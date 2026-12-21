// Framer Motion 10 infers its HTML props from factory types removed in React 19.
import type { JSX as ReactJSX } from 'react';

declare module 'react' {
  type DetailedHTMLFactory<Props, Element> = (props: Props) => Element;
  type ReactHTML = {
    [Tag in keyof HTMLElementTagNameMap & keyof ReactJSX.IntrinsicElements]:
      DetailedHTMLFactory<ReactJSX.IntrinsicElements[Tag], HTMLElementTagNameMap[Tag]>
  };
}
