import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FAQ_ITEMS } from '../../core/site';
import { Reveal } from '../../shared/directives/reveal';
import { Section } from '../../shared/ui/section/section';
import { SectionHeading } from '../../shared/ui/section-heading/section-heading';

@Component({
  selector: 'app-faq',
  imports: [Section, SectionHeading, Reveal],
  templateUrl: './faq.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Faq {
  protected readonly items = FAQ_ITEMS;
}
