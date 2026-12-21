import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';

interface RouterContextValue {
  pathname: string;
  hash: string;
  navigate: (to: string, options?: { replace?: boolean }) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

function normalizePath(path: string): string {
  if (!path) return '/';
  const clean = path.split('#')[0].split('?')[0] || '/';
  if (clean.length > 1 && clean.endsWith('/')) {
    return clean.slice(0, -1);
  }
  return clean;
}

function getHash(to: string): string {
  const hashIndex = to.indexOf('#');
  return hashIndex >= 0 ? to.slice(hashIndex) : '';
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [locationState, setLocationState] = useState(() => ({
    pathname: normalizePath(window.location.pathname),
    hash: window.location.hash,
  }));

  useEffect(() => {
    const handlePopState = () => {
      setLocationState({
        pathname: normalizePath(window.location.pathname),
        hash: window.location.hash,
      });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (locationState.hash) {
      const targetId = locationState.hash.slice(1);
      const timer = window.setTimeout(() => {
        const element = document.getElementById(targetId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 40);
      return () => window.clearTimeout(timer);
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [locationState.pathname, locationState.hash]);

  const navigate = useCallback(
    (to: string, options?: { replace?: boolean }) => {
      const nextPath = normalizePath(to);
      const nextHash = getHash(to);
      const nextUrl = `${nextPath}${nextHash}`;

      if (options?.replace) {
        window.history.replaceState({}, '', nextUrl);
      } else if (
        nextPath !== normalizePath(window.location.pathname) ||
        nextHash !== window.location.hash
      ) {
        window.history.pushState({}, '', nextUrl);
      }

      setLocationState({ pathname: nextPath, hash: nextHash });

      // Ensure same-page hash jumps still scroll when already on the same hash
      if (nextHash && nextPath === locationState.pathname) {
        const target = document.getElementById(nextHash.slice(1));
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      } else if (!nextHash && nextPath === locationState.pathname) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [locationState.pathname]
  );

  return (
    <RouterContext.Provider
      value={{
        pathname: locationState.pathname,
        hash: locationState.hash,
        navigate,
      }}
    >
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useRouter must be used within a RouterProvider');
  }
  return ctx;
}

interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
  replace?: boolean;
}

export function Link({ to, replace, onClick, target, ...rest }: LinkProps) {
  const { navigate } = useRouter();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);

    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.altKey ||
      event.ctrlKey ||
      event.shiftKey ||
      target === '_blank'
    ) {
      return;
    }

    // Allow external URLs, mailto, and tel links to behave normally
    if (/^(https?:|mailto:|tel:)/.test(to)) {
      return;
    }

    event.preventDefault();
    navigate(to, { replace });
  };

  return <a href={to} target={target} onClick={handleClick} {...rest} />;
}
