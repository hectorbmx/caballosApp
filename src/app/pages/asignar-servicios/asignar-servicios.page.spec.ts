import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AsignarServiciosPage } from './asignar-servicios.page';

describe('AsignarServiciosPage', () => {
  let component: AsignarServiciosPage;
  let fixture: ComponentFixture<AsignarServiciosPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(AsignarServiciosPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
