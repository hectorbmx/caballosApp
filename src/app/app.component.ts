import { Component } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { personCircle,chevronForwardOutline,personCircleOutline,listCircleOutline,chevronForward,closeCircle,searchCircleOutline,walletOutline,searchOutline,
  addCircleOutline,chevronBack
 } from 'ionicons/icons';
 


@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent {
  constructor() {
            addIcons({ chevronForwardOutline,personCircleOutline,listCircleOutline,chevronForward,closeCircle,searchOutline,walletOutline,addCircleOutline,chevronBack  });

  }
}
