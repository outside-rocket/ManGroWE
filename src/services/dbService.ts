import localforage from 'localforage';
import { v4 as uuidv4 } from 'uuid';

export interface GroceryItem {
    id: string;
    name: string;
    category: string;
    buyDate: string;
    expiryDate: string;
    status: 'active' | 'expired' | 'consumed';
}

// Ensure localforage uses IndexedDB (which acts as WebSQL/SQLite in modern browsers/Capacitor environments)
localforage.config({
    driver: [localforage.INDEXEDDB, localforage.WEBSQL, localforage.LOCALSTORAGE],
    name: 'mangrowe-db',
    version: 1.0,
    storeName: 'groceries',
    description: 'Datastore for Mangrowe app'
});

export const addGrocery = async (grocery: Omit<GroceryItem, 'id' | 'status'> & Partial<Pick<GroceryItem, 'status'>>): Promise<GroceryItem> => {
    const items = await getGroceries();
    const newItem: GroceryItem = {
        id: uuidv4(),
        status: 'active',
        ...grocery
    };
    items.push(newItem);
    await localforage.setItem('groceriesList', items);
    return newItem;
};

export const getGroceries = async (): Promise<GroceryItem[]> => {
    const items = await localforage.getItem<GroceryItem[]>('groceriesList');
    return items || [];
};

export const updateGrocery = async (updatedItem: GroceryItem): Promise<void> => {
    const items = await getGroceries();
    const index = items.findIndex(i => i.id === updatedItem.id);
    if (index !== -1) {
        items[index] = updatedItem;
        await localforage.setItem('groceriesList', items);
    }
};

export const deleteGrocery = async (id: string): Promise<void> => {
    const items = await getGroceries();
    const newItems = items.filter(i => i.id !== id);
    await localforage.setItem('groceriesList', newItems);
};

export const clearDatabase = async (): Promise<void> => {
    await localforage.clear();
};
