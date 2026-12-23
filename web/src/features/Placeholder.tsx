import { useTranslation } from 'react-i18next';

export function Placeholder({ titleKey, screen }: { titleKey: string; screen: string }) {
  const { t } = useTranslation();
  return (
    <section>
      <h1 className="page-title">{t(titleKey)}</h1>
      <p className="page-sub">
        {screen} · {t('common.comingSoon')}
      </p>
    </section>
  );
}
