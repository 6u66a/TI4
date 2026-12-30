import { Component, input, OnInit, signal } from '@angular/core';
import { Faction } from '../../data/data';
import { State } from '../../data/draft.interface';
import { TechColor, TechColors, Tech, RuntimeTech } from '../../data/tech-helper.interface';
import { factionIcons } from '../../data/resources';

@Component({
  standalone: false,
  selector: 'app-tech-picker',
  templateUrl: './tech-picker.component.html',
  styleUrls: ['./tech-picker.component.css']
})
export class TechPickerComponent implements OnInit {

  public state = signal<State | undefined>(undefined);
  public provided = signal<TechColors>({
    [TechColor.blue]: 0,
    [TechColor.red]: 0,
    [TechColor.green]: 0,
    [TechColor.yellow]: 0,
    [TechColor.black]: 0
  });

  public colorEnum = TechColor;
  public Arr = Array;
  public selectedTechColors = signal<TechColors>({
    [TechColor.green]: 0,
    [TechColor.yellow]: 0,
    [TechColor.blue]: 0,
    [TechColor.red]: 0
  });
  faction = input<Faction>();
  tech = input<Tech[]>([]);

  constructor() { }

  factionIcon(faction: Faction | undefined): string | undefined {
    const iconName = faction ? factionIcons[Number(faction.id)] : undefined;
    return iconName ? `assets/factions/${iconName}` : undefined;
  }

  distanceSorter(itemA: RuntimeTech, itemB: RuntimeTech): number {
    if (itemA.researched && !itemB.researched) {
      return -1;
    } else if (!itemA.researched && itemB.researched) {
      return 1;
    }
    if (itemA.available && !itemB.available) {
      return -1;
    } else if (!itemA.available && itemB.available) {
      return 1;
    }
    if (itemA.available && itemB.available) {
      return itemB.tech.rank - itemA.tech.rank;
    }
    if (itemA.researchDistance === itemB.researchDistance) {
      return itemB.tech.rank - itemA.tech.rank;
    }
    return itemA.researchDistance - itemB.researchDistance;
  }

  selectedTechColorIndices(color: TechColor): number[] {
    const count = this.selectedTechColors()[color] ?? 0;
    return Array.from({ length: count }, (_, index) => index);
  }

  selectTechColor(color: TechColor): void {
    const count = this.selectedTechColors()[color] ?? 0;
    this.setSelectedTechColorCount(color, count + 1);
  }

  deselectTechColor(color: TechColor): void {
    const count = this.selectedTechColors()[color] ?? 0;
    if (count === 0) {
      return;
    }
    this.setSelectedTechColorCount(color, count - 1);
  }

  private setSelectedTechColorCount(color: TechColor, nextCount: number): void {
    const count = this.selectedTechColors()[color] ?? 0;
    this.selectedTechColors.update(colors => ({ ...colors, [color]: nextCount }));

    const nextProvided = { ...this.provided(), [color]: this.provided()[color] + (nextCount - count) };
    this.provided.set(nextProvided);
    this.state.update(state => state ? {
      ...state,
      tech: state.tech
        .map(item => ({ ...item, provided: nextProvided }))
        .map(item => { this.updateRequirements(item); return item; })
        .sort(this.distanceSorter)
    } : state);
  }

  ngOnInit() {
    const provided = { ...this.provided() };
    const runtimeTech = this.tech().map(item => {
      const startingTech = this.faction()?.startingtech.indexOf(item.id) !== -1;
      if (startingTech) {
        provided[item.provides]++;
      }
      return { tech: item, researched: startingTech, provided, available: false, researchDistance: 0 };
    });
    this.provided.set(provided);
    this.state.set({ faction: this.faction(), tech: runtimeTech });
    this.state.update(state => state ? { ...state, tech: state.tech.map(item => { this.updateRequirements(item); return item; }).sort(this.distanceSorter) } : state);
  }

  updateRequirements(tech: RuntimeTech): void {
    tech.available = this.checkForMatchingRequirements(tech, this.provided());
  }

  checkForMatchingRequirements(tech: RuntimeTech, provided: TechColors): boolean {
    let techDistance = 0;
    for (const color in tech.tech.requirements) {
      if (tech.provided[color] < tech.tech.requirements[color]) {
        techDistance += tech.tech.requirements[color] - tech.provided[color];
      }
    }
    tech.researchDistance = techDistance;
    return (techDistance === 0);
  }

  onResearched(tech: RuntimeTech) {
    const nextProvided = { ...this.provided() };
    tech.researched = !tech.researched;
    if (tech.tech.provides !== undefined) {
      (tech.researched) ? nextProvided[tech.tech.provides]++ : nextProvided[tech.tech.provides]--;
    }
    this.provided.set(nextProvided);
    this.state.update(state => state ? { ...state, tech: state.tech.map(item => ({ ...item, provided: nextProvided })).map(item => { this.updateRequirements(item); return item; }).sort(this.distanceSorter) } : state);
  }
}
