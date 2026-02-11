import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ClientesPagosPage } from './clientes-pagos.page';

describe('ClientesPagosPage', () => {
  let component: ClientesPagosPage;
  let fixture: ComponentFixture<ClientesPagosPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ClientesPagosPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
