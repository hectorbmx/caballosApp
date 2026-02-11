import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CaballoNuevoPage } from './caballo-nuevo.page';

describe('CaballoNuevoPage', () => {
  let component: CaballoNuevoPage;
  let fixture: ComponentFixture<CaballoNuevoPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(CaballoNuevoPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
