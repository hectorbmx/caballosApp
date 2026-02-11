import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ClientesCuentasPage } from './clientes-cuentas.page';

describe('ClientesCuentasPage', () => {
  let component: ClientesCuentasPage;
  let fixture: ComponentFixture<ClientesCuentasPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ClientesCuentasPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
