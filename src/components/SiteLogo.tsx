import type { ComponentProps, Ref } from "react";

const MADE = "https://storage.googleapis.com/webild/generated/logos/50963eb9-552f-45e8-b77f-61e3b6b9c46a-1798614836892.svg";

const SiteLogo = ({ src, alt, className, style, ref, phoneMark, ...rest }: ComponentProps<"img"> & { phoneMark?: boolean }) => {
  if (src !== MADE) return <img ref={ref} src={src} alt={alt} className={className} style={style} {...rest} />;
  if (phoneMark && alt) {
    return (
      <>
        <SiteLogo ref={ref} src={src} alt={alt} className={(className ?? "") + " max-sm:hidden"} style={style} />
        <span role="img" aria-label={alt} className="contents">
          <SiteLogo src={src} alt="" className={(className ?? "") + " sm:hidden"} style={style} />
        </span>
      </>
    );
  }
  const isMark = !alt;
  return (
    <svg
      ref={ref as unknown as Ref<SVGSVGElement>}
      viewBox={isMark ? "0 -91 112 112" : "0 -91 1008.5 112"}
      preserveAspectRatio={/object-center|w-full/.test(className ?? "") && !/object-left/.test(className ?? "") ? "xMidYMid meet" : "xMinYMid meet"}
      fill="currentColor"
      role={isMark ? undefined : "img"}
      aria-label={isMark ? undefined : alt}
      aria-hidden={isMark || undefined}
      className={className}
      style={{ overflow: "visible", filter: "none", ...style }}
    >
      <g transform="translate(0 -91) scale(1.12)">
        <path fillRule="evenodd" d="M50 8 L88 29 L88 71 L50 92 L12 71 L12 29 Z M50 18 L21 34 L21 66 L50 82 L79 66 L79 34 Z M32 36 L58 36 L44 68 L34 68 L45 44 L32 44 Z M48 48 L70 48 L59 74 L50 74 L59 55 L48 55 Z M67 34 A 4.5 4.5 0 1 0 67 43 A 4.5 4.5 0 1 0 67 34 Z" />
      </g>
      {!isMark && <path d="M146.5 -70L190.4 -70L201.1 -59.2L201.1 -34.7L190.3 -23.8L160.1 -23.8L160.1 0L146.5 0ZM184.2 -35.2L187.7 -38.7L187.7 -55.1L184.2 -58.6L160.1 -58.6L160.1 -35.2ZM280.1 -23.2L280.1 0L266.5 0L266.5 -20.1L260.5 -26.8L238.7 -26.8L238.7 0L225.1 0L225.1 -70L269 -70L279.7 -59.2L279.7 -38L272.9 -31.1ZM238.7 -38L262.8 -38L266.3 -41.5L266.3 -55.1L262.8 -58.6L238.7 -58.6ZM305.6 -11.5L305.6 -58.5L317.1 -70L353.1 -70L364.6 -58.5L364.6 -11.5L353.1 0L317.1 0ZM345.9 -11.6L351 -16.7L351 -53.3L345.9 -58.4L324.3 -58.4L319.2 -53.3L319.2 -16.7L324.3 -11.6ZM405 -58.5L384.1 -58.5L384.1 -70L439.5 -70L439.5 -58.5L418.6 -58.5L418.6 0L405 0ZM459 -11.5L459 -58.5L470.5 -70L506.5 -70L518 -58.5L518 -11.5L506.5 0L470.5 0ZM499.3 -11.6L504.4 -16.7L504.4 -53.3L499.3 -58.4L477.7 -58.4L472.6 -53.3L472.6 -16.7L477.7 -11.6ZM543 -11.5L543 -58.5L554.5 -70L588.7 -70L600 -58.7L600 -48L586.4 -48L586.4 -53.7L581.7 -58.4L561.7 -58.4L556.6 -53.3L556.6 -16.7L561.7 -11.6L581.7 -11.6L586.4 -16.3L586.4 -22L600 -22L600 -11.3L588.7 0L554.5 0ZM622.5 -11.5L622.5 -58.5L634 -70L670 -70L681.5 -58.5L681.5 -11.5L670 0L634 0ZM662.8 -11.6L667.9 -16.7L667.9 -53.3L662.8 -58.4L641.2 -58.4L636.1 -53.3L636.1 -16.7L641.2 -11.6ZM707.5 -70L721.1 -70L721.1 -11.5L756.1 -11.5L756.1 0L707.5 0ZM847.8 -57.5L847.8 -58.4L812.8 -58.4L812.8 -70L862 -70L862 -57.2L833.9 0L819.5 0ZM914 -57.5L914 -58.4L879 -58.4L879 -70L928.2 -70L928.2 -57.2L900.1 0L885.7 0ZM949.7 -10.8L949.7 -29.8L956 -36.1L950.7 -41.4L950.7 -59.2L961.5 -70L991.7 -70L1002.5 -59.2L1002.5 -41.4L997.2 -36.1L1003.5 -29.8L1003.5 -10.8L992.7 0L960.5 0ZM985.4 -41.2L988.9 -44.7L988.9 -54.9L985.4 -58.4L967.8 -58.4L964.3 -54.9L964.3 -44.7L967.8 -41.2ZM986.4 -11.6L989.9 -15.1L989.9 -26.3L986.4 -29.8L966.8 -29.8L963.3 -26.3L963.3 -15.1L966.8 -11.6Z" />}
    </svg>
  );
};

export default SiteLogo;
