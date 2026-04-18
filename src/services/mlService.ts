import moment from 'moment';

const getBase64FromImage = (img: HTMLImageElement): string => {
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(img, 0, 0);
    return canvas.toDataURL('image/jpeg', 0.8);
};

// Hardcoded API key provided by user
const GEMINI_API_KEY = "AIzaSyC9vn0W-SUYbuse8CSV6mdnEVDlMK4P6gI";

export const predictGroceriesFromImage = async (imageElement: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement) => {
    const base64Image = getBase64FromImage(imageElement as HTMLImageElement);
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
    
    // We engineer the perfect prompt for Gemini to act as a strict Grocery AI Data extractor
    const requestBody = {
        contents: [{
            parts: [
                { text: "Analyze this image and list all the grocery items you can find. Return ONLY a valid JSON array of objects. Each object must exactly have string 'name' (capitalized), string 'category' (e.g. Fruits, Meats, Packages, Utensils, Household), and a number 'expiryDays' (realistic estimated fridge/pantry survival days). Do not include markdown formatting or backticks, return raw array." },
                {
                    inline_data: {
                        mime_type: "image/jpeg",
                        data: base64Image.split(',')[1] // Strip the data uri prefix
                    }
                }
            ]
        }]
    };

    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API ${response.status}: ${errorText}`);
    }
    
    const result = await response.json();
    const rawText = result.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
        throw new Error("No text returned by Gemini");
    }
    
    // Parse the JSON array safely
    let detectedItems = [];
    try {
        const cleanJson = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
        detectedItems = JSON.parse(cleanJson);
    } catch (parseError) {
        throw new Error(`JSON Parse Failed: ${rawText}`);
    }
    
    // Map it to our database structure dynamically
    const mappedItems = detectedItems.map((item: any) => ({
        name: item.name,
        category: item.category,
        buyDate: moment().toISOString(),
        expiryDate: moment().add(item.expiryDays, 'days').toISOString()
    }));

    // Deduplicate
    const uniqueItems = new Map();
    for (const item of mappedItems) {
        if (!uniqueItems.has(item.name)) {
            uniqueItems.set(item.name, item);
        }
    }
    return Array.from(uniqueItems.values());
};

// --- Advanced Predictions Engine --- //

export const generatePredictions = (history: any[]) => {
    const now = moment();
    const oneWeekAgo = moment().subtract(7, 'days');

    // 1. & 10. Summary & Frequencies
    const frequencies: Record<string, number> = {};
    let itemsThisWeek = 0;
    let expiredCount = 0;
    let consumedCount = 0;
    const categoryCounts: Record<string, number> = {};
    let wastageDict: Record<string, number> = {};
    
    const purchaseDatesByItem: Record<string, moment.Moment[]> = {};

    history.forEach(item => {
        const bd = moment(item.buyDate);
        if (bd.isAfter(oneWeekAgo)) itemsThisWeek++;
        if (item.status === 'expired') {
            expiredCount++;
            wastageDict[item.name] = (wastageDict[item.name] || 0) + 1;
        }
        if (item.status === 'consumed') consumedCount++;
        
        frequencies[item.name] = (frequencies[item.name] || 0) + 1;
        categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
        
        if (!purchaseDatesByItem[item.name]) purchaseDatesByItem[item.name] = [];
        purchaseDatesByItem[item.name].push(bd);
    });

    const mostCommonItem = Object.entries(frequencies).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Nothing yet';

    // Top 10 frequencies
    const freqChart = Object.entries(frequencies)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([name, count]) => ({ name, count }));

    // 2. Next Likely Purchase & 9. Consumption Rate (Gap calculation)
    const nextPurchases = [];
    const consumptionRates = [];
    for (const [name, dates] of Object.entries(purchaseDatesByItem)) {
        if (dates.length > 1) {
            dates.sort((a, b) => a.valueOf() - b.valueOf());
            let sumGaps = 0;
            for (let i = 1; i < dates.length; i++) {
                sumGaps += dates[i].diff(dates[i - 1], 'days');
            }
            const avgGap = sumGaps / (dates.length - 1);
            const lastBought = dates[dates.length - 1];
            const nextLikelyDate = lastBought.clone().add(avgGap, 'days');
            
            consumptionRates.push({ name, avgGap: Math.round(avgGap) });
            
            if (nextLikelyDate.isBetween(now, now.clone().add(7, 'days'))) {
                nextPurchases.push({ name, daysUntil: nextLikelyDate.diff(now, 'days') });
            }
        }
    }
    nextPurchases.sort((a, b) => a.daysUntil - b.daysUntil);

    // 3. Restock Alerts (Smart)
    const activeItems = history.filter(i => i.status === 'active');
    const restockAlerts = activeItems
        .map(i => {
            const exp = moment(i.expiryDate);
            return { name: i.name, daysToExpiry: exp.diff(now, 'days') };
        })
        .filter(i => i.daysToExpiry >= 0 && i.daysToExpiry <= 3) // Expires within 3 days
        .sort((a, b) => a.daysToExpiry - b.daysToExpiry);

    // 4. Spending Trend (Weekly purchase counts over last 4 weeks)
    const weeklyTrends = [
        { name: '3w ago', uv: 0 },
        { name: '2w ago', uv: 0 },
        { name: 'Last Week', uv: 0 },
        { name: 'This Week', uv: 0 }
    ];
    history.forEach(item => {
        const diff = now.diff(moment(item.buyDate), 'weeks');
        if (diff === 0) weeklyTrends[3].uv++;
        else if (diff === 1) weeklyTrends[2].uv++;
        else if (diff === 2) weeklyTrends[1].uv++;
        else if (diff === 3) weeklyTrends[0].uv++;
    });

    // 5. Recurring Patterns
    const dayFrequencies: Record<number, number> = {};
    history.forEach(item => {
        const day = moment(item.buyDate).day(); // 0 is Sunday
        dayFrequencies[day] = (dayFrequencies[day] || 0) + 1;
    });
    const bestDayIdx = Object.entries(dayFrequencies).sort((a, b) => b[1] - a[1])[0]?.[0];
    const bestDay = bestDayIdx ? moment().day(parseInt(bestDayIdx)).format('dddd') : null;

    // 6. Wastage
    const topWasted = Object.entries(wastageDict)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([name, count]) => ({ name, count }));

    // 7. Category Trends
    const pieColors = ['#00db75', '#00c6ff', '#b052ff', '#ffc409', '#ff4961', '#92949c'];
    const categoryChart = Object.entries(categoryCounts).map(([name, value], i) => ({
        name, value, fill: pieColors[i % pieColors.length]
    }));

    // 8. Smart Suggestions
    const suggestions = [];
    if (nextPurchases.length > 0) {
        suggestions.push(`You may need ${nextPurchases[0].name} soon.`);
    }
    if (topWasted.length > 0) {
        suggestions.push(`Avoid buying ${topWasted[0].name} in bulk - it often gets wasted.`);
    }
    if (bestDay) {
        suggestions.push(`You often buy groceries on ${bestDay}s. Prepare a list!`);
    }
    if (itemsThisWeek > 20) {
        suggestions.push(`High spending this week! Try consuming your active inventory.`);
    }

    return {
        summary: {
            itemsThisWeek,
            mostCommonItem,
            expiredCount
        },
        freqChart,
        nextPurchases: nextPurchases.slice(0, 3),
        restockAlerts,
        weeklyTrends,
        topWasted,
        categoryChart,
        suggestions,
        consumptionRates: consumptionRates.slice(0, 5),
        bestDay
    };
};
