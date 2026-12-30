import { Injectable, signal } from '@angular/core';
import { Edition } from "../data/data";

@Injectable({ providedIn: 'root' })
export class SettingsService {
  public settings = signal<Settings>({
    editions: [Edition.Base, Edition.PoK],
    additionalFactions: 0
  });
}

export interface Settings {
  editions: Array<Edition>;
  additionalFactions: number;
}
