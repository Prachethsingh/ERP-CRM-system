/** Small hand-drawn-feel stroke icons (no emoji anywhere in the UI). */

interface IconProps {
  className?: string;
}

function base(path: React.ReactNode) {
  return function Icon({ className = 'h-5 w-5' }: IconProps) {
    return (
      <svg
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {path}
      </svg>
    );
  };
}

export const DashboardIcon = base(
  <>
    <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
    <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
    <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
    <rect x="13.5" y="13.5" width="7" height="7" rx="3.5" />
  </>,
);

export const CustomersIcon = base(
  <>
    <circle cx="9" cy="8" r="3.2" />
    <path d="M3.5 19.5c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5" />
    <circle cx="17" cy="9" r="2.4" />
    <path d="M16.5 14.6c2 .3 3.5 1.7 4 4" />
  </>,
);

export const ProductsIcon = base(
  <>
    <path d="M12 3.5 20 7.5v9l-8 4-8-4v-9l8-4Z" />
    <path d="M4 7.5l8 4 8-4" />
    <path d="M12 11.5v9" />
  </>,
);

export const ChallansIcon = base(
  <>
    <path d="M6 3.5h12V20l-2-1.4L14 20l-2-1.4L10 20l-2-1.4L6 20V3.5Z" />
    <path d="M9 8h6M9 11.5h6" />
  </>,
);

export const LeadIcon = base(
  <>
    <circle cx="10" cy="8" r="3.2" />
    <path d="M4.5 19.5c.6-3 2.8-4.5 5.5-4.5 1.4 0 2.6.4 3.6 1.2" />
    <path d="M18.5 14v6M15.5 17h6" />
  </>,
);

export const AlertIcon = base(
  <>
    <path d="M12 4 21 19.5H3L12 4Z" />
    <path d="M12 10v4.5" />
    <circle cx="12" cy="17.2" r="0.4" fill="currentColor" />
  </>,
);

export const ClockIcon = base(
  <>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </>,
);

export const CheckIcon = base(
  <>
    <circle cx="12" cy="12" r="8.5" />
    <path d="m8.5 12.2 2.4 2.4 4.6-5" />
  </>,
);

export const LogoutIcon = base(
  <>
    <path d="M14 4h4.5A1.5 1.5 0 0 1 20 5.5v13A1.5 1.5 0 0 1 18.5 20H14" />
    <path d="M4 12h11M11.5 8 15.5 12l-4 4" />
  </>,
);
