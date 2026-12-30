import { Component, EventEmitter, input, Output, signal } from '@angular/core';
import { RuntimeTech, TechColor, TechColors } from '../../data/tech-helper.interface';
import { Edition } from '../../data/data';

@Component({
  standalone: false,
  selector: 'app-tech',
  templateUrl: './tech.component.html',
  styleUrls: ['./tech.component.css'],
})
export class TechComponent {

  tech = input<RuntimeTech>({
    tech: { id: 0, name: "", requirements: [], description: "", provides: 0, edition: Edition.Base, rank: 0 },
    provided: {},
    researched: false,
    researchDistance: 0,
    available: false
  });
  provided = input<TechColors>({});
  @Output() researched: EventEmitter<RuntimeTech> = new EventEmitter<RuntimeTech>();

  public showDescription = signal(false);

  techColor(): string {
    switch (this.tech().tech.provides) {
      case TechColor.black:
        return "white";
      case TechColor.blue:
        return "blue";
      case TechColor.red:
        return "red";
      case TechColor.green:
        return "green";
      case TechColor.yellow:
        return "yellow";
    }
  }

  constructor() {
  }

  researchMe(event: MouseEvent) {
    event.cancelBubble = true;
    this.researched.emit(this.tech());
  }

}
