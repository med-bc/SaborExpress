import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { AssetUrlPipe } from './asset-url.pipe';

describe('AssetUrlPipe', () => {
  let pipe: AssetUrlPipe;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: DOCUMENT,
          useValue: { baseURI: 'https://med-bc.github.io/SaborExpress/' },
        },
      ],
    });
    pipe = TestBed.runInInjectionContext(() => new AssetUrlPipe());
  });

  it('resolves root-relative assets under the GitHub Pages project path', () => {
    expect(pipe.transform('/images/lomo-saltado.jpg'))
      .toBe('https://med-bc.github.io/SaborExpress/images/lomo-saltado.jpg');
  });

  it('preserves asset URLs that already include the project path', () => {
    expect(pipe.transform('/SaborExpress/images/pizza-brasa.jpg'))
      .toBe('https://med-bc.github.io/SaborExpress/images/pizza-brasa.jpg');
  });

  it('leaves external image URLs unchanged', () => {
    expect(pipe.transform('https://cdn.example.com/meal.jpg'))
      .toBe('https://cdn.example.com/meal.jpg');
  });
});
