declare module '*?keids-filtered-list' {
  const markup: string;
  export default markup;
}

declare module 'virtual:keids-component-guides' {
  type ComponentId = import('./navigation').ComponentId;
  type ComponentGuide = import('../../scripts/component-guide').ComponentGuide;
  const guides: Record<ComponentId, ComponentGuide>;
  export default guides;
}
