import React, { useEffect, useState } from 'react';
import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonGrid, IonRow, IonCol, IonBadge, IonIcon, useIonViewWillEnter } from '@ionic/react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { bulbOutline, warningOutline, timeOutline, trendingUpOutline, syncOutline } from 'ionicons/icons';
import { getGroceries } from '../services/dbService';
import { generatePredictions } from '../services/mlService';

const GraphScreen: React.FC = () => {
  const [data, setData] = useState<any>(null);

  const loadPredictions = async () => {
    const dbItems = await getGroceries();
    const predictions = generatePredictions(dbItems);
    setData(predictions);
  };

  useIonViewWillEnter(() => {
    loadPredictions();
  });

  if (!data) {
    return <IonPage><IonContent><p style={{ textAlign: 'center', marginTop: '50px' }}>Loading predictions...</p></IonContent></IonPage>;
  }

  const { summary, freqChart, nextPurchases, restockAlerts, weeklyTrends, topWasted, categoryChart, suggestions, consumptionRates } = data;

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="transparent">
          <IonTitle color="light"><b>ManGroWE</b> Trends</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen className="ion-padding" style={{ '--background': '#0f1115' }}>

        {/* 10. Weekly Summary Card */}
        <IonCard className="glass-panel" style={{ background: 'linear-gradient(135deg, rgba(0,219,117,0.2) 0%, rgba(0,198,255,0.2) 100%)' }}>
          <IonCardContent>
            <h2 style={{ color: '#fff', fontWeight: 'bold' }}>This Week's Summary</h2>
            <p style={{ fontSize: '1.1em', marginTop: '10px' }}>
              You bought <strong>{summary.itemsThisWeek} items</strong>.
              Most common: <strong>{summary.mostCommonItem}</strong>. <br />
              <strong>{summary.expiredCount}</strong> items expired total.
            </p>
          </IonCardContent>
        </IonCard>

        {/* 8. Smart Suggestions */}
        {suggestions.length > 0 && (
          <IonCard className="glass-panel">
            <IonCardHeader><IonCardTitle color="light" style={{fontWeight: 'bold'}}><IonIcon icon={bulbOutline} color="primary" /> Smart Suggestions</IonCardTitle></IonCardHeader>
            <IonCardContent>
              <ul style={{ paddingLeft: '20px', margin: 0, color: '#fff' }}>
                {suggestions.map((s: string, i: number) => <li key={i} style={{ marginBottom: '8px' }}>{s}</li>)}
              </ul>
            </IonCardContent>
          </IonCard>
        )}

        {/* 3. Restock Alerts */}
        {restockAlerts.length > 0 && (
          <IonCard className="glass-panel" style={{ borderLeft: '4px solid var(--ion-color-danger)' }}>
            <IonCardHeader><IonCardTitle color="light" style={{fontWeight: 'bold'}}><IonIcon icon={warningOutline} color="danger" /> Restock Alerts</IonCardTitle></IonCardHeader>
            <IonCardContent>
              {restockAlerts.map((a: any, i: number) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#fff' }}>
                  <span>{a.name}</span>
                  <IonBadge color="danger">Out in {a.daysToExpiry} days</IonBadge>
                </div>
              ))}
            </IonCardContent>
          </IonCard>
        )}

        {/* 2. & 9. Next Likely Purchase / Consumption Rate */}
        {(nextPurchases.length > 0 || consumptionRates.length > 0) && (
          <IonGrid>
            <IonRow>
              <IonCol size="6">
                <IonCard className="glass-panel" style={{ height: '100%', margin: 0 }}>
                  <IonCardHeader><IonCardTitle color="light" style={{ fontSize: '1em', fontWeight: 'bold' }}><IonIcon icon={timeOutline} /> Buy Next</IonCardTitle></IonCardHeader>
                  <IonCardContent>
                    {nextPurchases.map((p: any, i: number) => (
                      <p key={i} style={{ fontSize: '0.9em', color: '#fff' }}>{p.name} (in {p.daysUntil}d)</p>
                    ))}
                    {nextPurchases.length === 0 && <p style={{ fontSize: '0.9em', color: '#fff' }}>Not enough data</p>}
                  </IonCardContent>
                </IonCard>
              </IonCol>
              <IonCol size="6">
                <IonCard className="glass-panel" style={{ height: '100%', margin: 0 }}>
                  <IonCardHeader><IonCardTitle color="light" style={{ fontSize: '1em', fontWeight: 'bold' }}><IonIcon icon={syncOutline} /> Used Every</IonCardTitle></IonCardHeader>
                  <IonCardContent>
                    {consumptionRates.map((c: any, i: number) => (
                      <p key={i} style={{ fontSize: '0.9em', color: '#fff' }}>{c.name} ({c.avgGap}d)</p>
                    ))}
                    {consumptionRates.length === 0 && <p style={{ fontSize: '0.9em', color: '#fff' }}>Not enough data</p>}
                  </IonCardContent>
                </IonCard>
              </IonCol>
            </IonRow>
          </IonGrid>
        )}

        {/* 6. Wastage Prediction */}
        {topWasted.length > 0 && (
          <IonCard className="glass-panel">
            <IonCardHeader><IonCardTitle color="light" style={{fontWeight: 'bold'}}>Wastage Warnings</IonCardTitle></IonCardHeader>
            <IonCardContent>
              {topWasted.map((w: any, i: number) => (
                <p key={i} style={{ color: 'var(--ion-color-danger)' }}>
                  ⚠️ {w.name} expired {w.count} times → buy less
                </p>
              ))}
            </IonCardContent>
          </IonCard>
        )}

        {/* 1. Frequencies Chart */}
        <IonCard className="glass-panel">
          <IonCardHeader><IonCardTitle color="light" style={{fontWeight: 'bold'}}>Most Bought Items</IonCardTitle></IonCardHeader>
          <IonCardContent>
            <div style={{ height: 250 }}>
              {freqChart.length > 0 ? (
                <ResponsiveContainer>
                  <BarChart data={freqChart} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                    <XAxis dataKey="name" stroke="#ccc" tick={{ fontSize: 12 }} />
                    <YAxis stroke="#ccc" />
                    <Tooltip contentStyle={{ backgroundColor: '#222', borderColor: '#444' }} />
                    <Bar dataKey="count" fill="var(--ion-color-primary)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <p>No data</p>}
            </div>
          </IonCardContent>
        </IonCard>

        {/* 4. Spending Trend */}
        <IonCard className="glass-panel">
          <IonCardHeader><IonCardTitle color="light" style={{fontWeight: 'bold'}}><IonIcon icon={trendingUpOutline} /> Volume Trends</IonCardTitle></IonCardHeader>
          <IonCardContent>
            <div style={{ height: 200 }}>
              <ResponsiveContainer>
                <LineChart data={weeklyTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="name" stroke="#ccc" tick={{ fontSize: 12 }} />
                  <YAxis stroke="#ccc" />
                  <Tooltip contentStyle={{ backgroundColor: '#222', borderColor: '#444' }} />
                  <Line type="monotone" dataKey="uv" stroke="var(--ion-color-secondary)" strokeWidth={3} dot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </IonCardContent>
        </IonCard>

        {/* 7. Category Trends */}
        <IonCard className="glass-panel">
          <IonCardHeader><IonCardTitle color="light" style={{fontWeight: 'bold'}}>Category Distribution</IonCardTitle></IonCardHeader>
          <IonCardContent>
            <div style={{ height: 250 }}>
              {categoryChart.length > 0 ? (
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={categoryChart} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                      {categoryChart.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#222', borderColor: '#444' }} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : <p>No data</p>}
            </div>
          </IonCardContent>
        </IonCard>

      </IonContent>
    </IonPage>
  );
};

export default GraphScreen;
