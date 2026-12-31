/** iPhone and iPad get the system look. The same check is the `ios` variant in main.css. */
export const isIos = typeof CSS !== 'undefined' && CSS.supports('-webkit-touch-callout', 'none');
