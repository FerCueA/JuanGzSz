import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GALLERY } from '../../core/site';
import { Reveal } from '../../shared/directives/reveal';
import { Section } from '../../shared/ui/section/section';
import { SectionHeading } from '../../shared/ui/section-heading/section-heading';

@Component({
  selector: 'app-gallery',
  imports: [Section, SectionHeading, Reveal],
  templateUrl: './gallery.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Gallery {
  protected readonly images = GALLERY;
}
