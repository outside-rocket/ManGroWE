import React from 'react';
import { Redirect, Route } from 'react-router-dom';
import {
  IonApp,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
  setupIonicReact
} from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { cameraOutline, statsChartOutline, listOutline, settingsOutline } from 'ionicons/icons';
import InputImage from './pages/InputImage';
import GraphScreen from './pages/GraphScreen';
import InventoryScreen from './pages/InventoryScreen';
import DatabaseEditor from './pages/DatabaseEditor';

/* Core CSS required for Ionic components to work properly */
import '@ionic/react/css/core.css';

/* Basic CSS for apps built with Ionic */
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

/* Optional CSS utils that can be commented out */
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

/* Theme variables */
import './theme/variables.css';

setupIonicReact({
  mode: 'md'
});

const App: React.FC = () => (
  <IonApp>
    <IonReactRouter>
      <IonTabs>
        <IonRouterOutlet>
          <Route exact path="/input">
            <InputImage />
          </Route>
          <Route exact path="/graph">
            <GraphScreen />
          </Route>
          <Route path="/inventory">
            <InventoryScreen />
          </Route>
          <Route path="/editor">
            <DatabaseEditor />
          </Route>
          <Route exact path="/">
            <Redirect to="/input" />
          </Route>
        </IonRouterOutlet>
        <IonTabBar slot="bottom">
          <IonTabButton tab="input" href="/input">
            <IonIcon aria-hidden="true" icon={cameraOutline} />
            <IonLabel>Scan</IonLabel>
          </IonTabButton>
          <IonTabButton tab="graph" href="/graph">
            <IonIcon aria-hidden="true" icon={statsChartOutline} />
            <IonLabel>Trends</IonLabel>
          </IonTabButton>
          <IonTabButton tab="inventory" href="/inventory">
            <IonIcon aria-hidden="true" icon={listOutline} />
            <IonLabel>Groceries</IonLabel>
          </IonTabButton>
          <IonTabButton tab="editor" href="/editor">
            <IonIcon aria-hidden="true" icon={settingsOutline} />
            <IonLabel>Database</IonLabel>
          </IonTabButton>
        </IonTabBar>
      </IonTabs>
    </IonReactRouter>
  </IonApp>
);

export default App;
