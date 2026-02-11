import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ClientesCaballosPage } from './clientes-caballos.page';

describe('ClientesCaballosPage', () => {
  let component: ClientesCaballosPage;
  let fixture: ComponentFixture<ClientesCaballosPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ClientesCaballosPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
