import React, { useEffect, useState } from 'react';
import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar, IonList, IonItem, IonLabel, IonButton, IonIcon, IonItemSliding, IonItemOptions, IonItemOption, IonAlert, IonInput, IonSelect, IonSelectOption, IonCard } from '@ionic/react';
import { trashOutline, createOutline } from 'ionicons/icons';
import { getGroceries, updateGrocery, deleteGrocery, GroceryItem } from '../services/dbService';

const DatabaseEditor: React.FC = () => {
  const [items, setItems] = useState<GroceryItem[]>([]);
  const [editingItem, setEditingItem] = useState<GroceryItem | null>(null);
  const [alertObj, setAlertObj] = useState<{isOpen: boolean, header: string, message: string}>({ isOpen: false, header: '', message: '' });

  const loadData = async () => {
    const dbItems = await getGroceries();
    setItems(dbItems);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDelete = async (id: string) => {
    await deleteGrocery(id);
    loadData();
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="transparent">
          <IonTitle><b>ManGroWE</b> - Database</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen className="ion-padding">
        <p style={{ color: 'var(--ion-color-medium)', textAlign: 'center' }}>Swipe left on an item to Edit or Delete.</p>
        <IonList style={{ background: 'transparent' }}>
          {items.map(item => (
            <IonItemSliding key={item.id}>
              <IonItem className="glass-panel" style={{ '--background': 'transparent', marginBottom: '10px' }}>
                <IonLabel>
                  <h2>{item.name}</h2>
                  <p>Category: {item.category} | Status: {item.status}</p>
                </IonLabel>
              </IonItem>
              <IonItemOptions side="end">
                <IonItemOption color="primary" onClick={() => setEditingItem(item)}>
                  <IonIcon slot="icon-only" icon={createOutline} />
                </IonItemOption>
                <IonItemOption color="danger" onClick={() => handleDelete(item.id)}>
                  <IonIcon slot="icon-only" icon={trashOutline} />
                </IonItemOption>
              </IonItemOptions>
            </IonItemSliding>
          ))}
        </IonList>

        {/* Edit Modal (using simple alert workaround for brevity or rendering a form) */}
        {editingItem && (
          <IonCard className="glass-panel" style={{ position: 'absolute', top: '10%', left: '5%', width: '90%', zIndex: 10 }}>
            <IonHeader>
              <IonToolbar color="transparent">
                <IonTitle>Edit Item</IonTitle>
              </IonToolbar>
            </IonHeader>
            <IonContent className="ion-padding" style={{ height: '300px', '--background': 'transparent' }}>
              <IonItem style={{ '--background': 'transparent' }}>
                <IonLabel position="stacked">Name</IonLabel>
                <IonInput value={editingItem.name} onIonChange={e => setEditingItem({...editingItem, name: e.detail.value!})} />
              </IonItem>
              <IonItem style={{ '--background': 'transparent' }}>
                <IonLabel position="stacked">Status</IonLabel>
                <IonSelect value={editingItem.status} onIonChange={e => setEditingItem({...editingItem, status: e.detail.value})}>
                  <IonSelectOption value="active">Active</IonSelectOption>
                  <IonSelectOption value="expired">Expired</IonSelectOption>
                  <IonSelectOption value="consumed">Consumed</IonSelectOption>
                </IonSelect>
              </IonItem>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
                <IonButton color="medium" onClick={() => setEditingItem(null)}>Cancel</IonButton>
                <IonButton color="success" onClick={async () => {
                  await updateGrocery(editingItem);
                  setEditingItem(null);
                  loadData();
                }}>Save</IonButton>
              </div>
            </IonContent>
          </IonCard>
        )}
      </IonContent>
    </IonPage>
  );
};

export default DatabaseEditor;
