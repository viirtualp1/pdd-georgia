export default defineAppConfig({
  ui: {
    colors: {
      primary: 'neutral',
      neutral: 'neutral',
      success: 'green',
      error: 'red'
    },
    icons: {
      close: 'i-ph-x',
      check: 'i-ph-check',
      search: 'i-ph-magnifying-glass'
    },
    button: {
      slots: { base: 'justify-center font-semibold ios:rounded-full motion-safe:ios:transition-transform motion-safe:ios:active:scale-97' },
      variants: {
        variant: {
          /** Floats above the content: glass on iPhone, a plain outline elsewhere. */
          glass: { base: 'bg-default text-default ring ring-accented ring-inset ios:glass' }
        },
        size: {
          xl: { base: 'h-14 px-5 text-lg ios:h-auto ios:min-h-12.5 ios:py-3' }
        }
      },
      compoundVariants: [
        { color: 'neutral', variant: 'outline', class: { base: 'ios:bg-elevated ios:ring-0' } }
      ],
      defaultVariants: { size: 'xl' }
    },
    input: {
      slots: { base: 'ios:rounded-full ios:bg-elevated ios:ring-0' },
      variants: {
        size: {
          xl: { base: 'h-12 text-base' }
        }
      },
      defaultVariants: { size: 'xl', color: 'neutral' }
    },
    drawer: {
      slots: {
        overlay: 'bg-inverted/40 dark:bg-default/70 ios:bg-black/20',
        content: 'ios:inset-x-2 ios:bottom-2 ios:overflow-hidden ios:rounded-sheet ios:glass-sheet ios:ring-0 ios:after:hidden',
        container: 'mx-auto max-w-xl gap-6 px-5 pt-6 pb-safe-8 ios:pt-5 ios:pb-safe-2',
        close: 'ios:size-11 ios:min-h-11 ios:bg-elevated ios:p-0',
        title: 'font-display text-2xl ios:text-base'
      }
    },
    tabs: {
      slots: {
        list: 'ios:rounded-full',
        indicator: 'ios:rounded-full ios:bg-default ios:shadow-sm dark:ios:bg-accented',
        trigger: 'ios:rounded-full ios:text-highlighted ios:data-[state=active]:text-highlighted'
      }
    },
    slider: {
      slots: { thumb: 'ios:h-6 ios:w-9 ios:bg-white ios:shadow-md ios:ring-0' }
    }
  }
});
