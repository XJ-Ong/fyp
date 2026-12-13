import { NavLink } from 'react-router';
import { useTranslation } from 'react-i18next';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
    isActive
      ? 'bg-primary-500 text-white'
      : 'text-content-muted hover:bg-surface-muted hover:text-content'
  }`;

const NavBar = () => {
  const { t } = useTranslation();

  return (
    <nav aria-label="Primary" className="flex items-center gap-1">
      <NavLink to="/" end className={navClass}>
        {t('nav.analyze')}
      </NavLink>
      <NavLink to="/history" className={navClass}>
        {t('nav.history')}
      </NavLink>
      <NavLink to="/settings" className={navClass}>
        {t('nav.settings')}
      </NavLink>
    </nav>
  );
};

export default NavBar;
