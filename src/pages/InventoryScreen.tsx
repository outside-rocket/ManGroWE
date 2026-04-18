import React, { useEffect, useState } from 'react';
import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar, IonList, IonItem, IonLabel, IonBadge, IonSegment, IonSegmentButton, IonButton } from '@ionic/react';
import { getGroceries, updateGrocery, GroceryItem } from '../services/dbService';
import moment from 'moment';

const InventoryScreen: React.FC = () => {
  const [items, setItems] = useState<GroceryItem[]>([]);
  const [filter, setFilter] = useState<'active' | 'expired' | 'consumed'>('active');

  const loadData = async () => {
    const dbItems = await getGroceries();
    
    // Auto-update status based on date and PERSIST it if changed
    const updatedItems = await Promise.all(dbItems.map(async (item) => {
      const isExpired = moment().isAfter(moment(item.expiryDate));
      if (isExpired && item.status === 'active') {
        const updated = { ...item, status: 'expired' as const };
        await updateGrocery(updated);
        return updated;
      }
      return item;
    }));
    setItems(updatedItems);
  };

  useEffect(() => {
    loadData();
  }, []);

  const markAsConsumed = async (item: GroceryItem) => {
    const updated = { ...item, status: 'consumed' as const };
    await updateGrocery(updated);
    loadData();
  };

  const filteredItems = items.filter(i => i.status === filter);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="transparent">
          <IonTitle><b>ManGroWE</b> Inventory</IonTitle>
        </IonToolbar>
        <IonToolbar color="transparent" style={{ paddingBottom: '10px' }}>
          <IonSegment value={filter} onIonChange={e => setFilter(e.detail.value as any)} color="light">
            <IonSegmentButton value="active">
              <IonLabel style={{ color: '#fff', fontWeight: 'bold' }}>Active</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="expired">
              <IonLabel style={{ color: '#fff', fontWeight: 'bold' }}>Expired</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="consumed">
              <IonLabel style={{ color: '#fff', fontWeight: 'bold' }}>Used</IonLabel>
            </IonSegmentButton>
          </IonSegment>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen className="ion-padding">
        <IonList style={{ background: 'transparent' }}>
          {filteredItems.map(item => {
            const exp = moment(item.expiryDate);
            const daysLeft = exp.diff(moment(), 'days');
            const hoursLeft = exp.diff(moment(), 'hours');
            
            let timeLabel = "";
            if (item.status === 'active') {
              if (daysLeft > 0) timeLabel = `${daysLeft} days left`;
              else if (hoursLeft > 0) timeLabel = `${hoursLeft} hours left`;
              else timeLabel = "Expiring soon";
            } else if (item.status === 'expired') {
              const daysAgo = Math.abs(daysLeft);
              timeLabel = `Expired ${daysAgo === 0 ? 'today' : daysAgo + 'd ago'}`;
            }

            return (
              <IonItem key={item.id} className="glass-panel" style={{ marginBottom: '10px', '--background': 'transparent' }}>
                <IonLabel style={{ whiteSpace: 'normal' }}>
                  <h2 style={{ color: '#ffffff', fontWeight: 'bold' }}>{item.name}</h2>
                  <p style={{ color: '#cccccc' }}>Bought: {moment(item.buyDate).format('MMM D, YYYY')}</p>
                  <p style={{ color: '#cccccc' }}>Expires: {moment(item.expiryDate).format('MMM D, YYYY')}</p>
                </IonLabel>
                <div slot="end" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                  <IonBadge color={item.status === 'expired' ? 'danger' : (item.status === 'consumed' ? 'medium' : (daysLeft <= 3 ? 'warning' : 'success'))}>
                    {item.status === 'expired' ? 'Expired' : (item.status === 'consumed' ? 'Used' : 'Fresh')}
                  </IonBadge>
                  {item.status !== 'consumed' && (
                    <p style={{ fontSize: '0.85em', margin: 0, color: item.status === 'expired' ? 'var(--ion-color-danger)' : 'var(--ion-color-medium)' }}>
                      {timeLabel}
                    </p>
                  )}
                  {item.status === 'active' && (
                    <IonButton size="small" fill="outline" color="primary" onClick={() => markAsConsumed(item)} style={{ marginTop: '5px' }}>
                      Use
                    </IonButton>
                  )}
                </div>
              </IonItem>
            );
          })}
          {filteredItems.length === 0 && (
            <div style={{ textAlign: 'center', marginTop: '40px', color: '#fff', opacity: 0.7 }}>
              No {filter} items found.
            </div>
          )}
        </IonList>
      </IonContent>
    </IonPage>
  );
};

export default InventoryScreen;
