import React, { useRef, useState } from 'react';
import {
  IonContent, IonHeader, IonPage, IonTitle, IonToolbar, IonButton,
  IonIcon, IonCard, IonCardContent, IonCardHeader, IonCardTitle,
  IonSpinner, IonToast, useIonRouter, IonBadge
} from '@ionic/react';
import moment from 'moment';
import { cameraOutline, imagesOutline, saveOutline } from 'ionicons/icons';
import { predictGroceriesFromImage } from '../services/mlService';
import { addGrocery, GroceryItem } from '../services/dbService';

const InputImage: React.FC = () => {
  const router = useIonRouter();
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [detectedItems, setDetectedItems] = useState<any[]>([]);
  const [toastMessage, setToastMessage] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setImageSrc(url);
      setDetectedItems([]);
    }
  };

  const processImage = async () => {
    if (!imageRef.current) return;
    setIsProcessing(true);
    try {
      const items = await predictGroceriesFromImage(imageRef.current);
      setDetectedItems(items);
      if (items.length === 0) {
        setToastMessage('No groceries detected in the image.');
      } else {
        setToastMessage(`Detected ${items.length} items!`);
      }
    } catch (err: any) {
      console.error(err);
      setToastMessage(`Error: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const saveToDatabase = async () => {
    try {
      for (const item of detectedItems) {
        await addGrocery(item);
      }
      setToastMessage('Successfully saved to Database!');
      setDetectedItems([]);
      setImageSrc(null);


      router.push('/graph', 'root', 'replace');
    } catch (err) {
      console.error(err);
      setToastMessage('Failed to save to Database.');
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="transparent">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
            <img src="/assets/mang.png" alt="ManGroWE Logo" style={{ width: '32px', height: '32px', borderRadius: '6px' }} />
            <IonTitle style={{ margin: 0, padding: 0 }}><b>ManGroWE</b></IonTitle>
          </div>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen className="ion-padding">

        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            onChange={handleFileChange}
            style={{ display: 'none' }}
            capture="environment"
          />
          <IonButton className="glow-button" size="large" onClick={() => fileInputRef.current?.click()}>
            <IonIcon slot="start" icon={cameraOutline} />
            Capture / Upload
          </IonButton>
        </div>

        {imageSrc && (
          <IonCard className="glass-panel" style={{ marginTop: '20px' }}>
            <img
              ref={imageRef}
              src={imageSrc}
              alt="Grocery"
              style={{ width: '100%', maxHeight: '300px', objectFit: 'contain' }}
            />
            <IonCardContent style={{ textAlign: 'center' }}>
              <IonButton fill="outline" onClick={processImage} disabled={isProcessing}>
                {isProcessing ? <IonSpinner name="dots" /> : 'Run Image Detection'}
              </IonButton>
            </IonCardContent>
          </IonCard>
        )}

        {detectedItems.length > 0 && (
          <IonCard className="glass-panel" style={{ marginTop: '20px' }}>
            <IonCardHeader>
              <IonCardTitle style={{ color: 'var(--ion-color-primary)' }}>Detected Groceries</IonCardTitle>
            </IonCardHeader>
            <IonCardContent>
              <ul style={{ listStyleType: 'none', padding: 0 }}>
                {detectedItems.map((item, idx) => {
                  const days = moment(item.expiryDate).diff(moment(), 'days');
                  return (
                    <li key={idx} style={{ marginBottom: '10px', padding: '10px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <strong>{item.name}</strong> <br />
                        <small style={{ color: '#ccc' }}>Exp: {moment(item.expiryDate).format('MMM D')}</small>
                      </div>
                      <IonBadge color={days <= 3 ? 'warning' : 'success'}>
                        {days} days
                      </IonBadge>
                    </li>
                  );
                })}
              </ul>
              <IonButton expand="block" color="success" onClick={saveToDatabase}>
                <IonIcon slot="start" icon={saveOutline} />
                Add to Database
              </IonButton>
            </IonCardContent>
          </IonCard>
        )}

        <IonToast
          isOpen={!!toastMessage}
          message={toastMessage}
          duration={3000}
          onDidDismiss={() => setToastMessage('')}
        />
      </IonContent>
    </IonPage>
  );
};

export default InputImage;
