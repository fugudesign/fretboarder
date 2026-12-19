import { FC } from 'react';
import { useAppContext } from 'src/contexts/appContext';
import { Tab } from './icons';
import css from './ComingSoon.module.css';

/** Fonctionnalité à venir (#6 à #9) : son nom et ce qu'elle fera. */
const ComingSoon: FC<{ tab: Exclude<Tab, 'neck'> }> = ({ tab }) => {
  const { wording } = useAppContext();
  return (
    <section className={css.root} aria-label={wording.tabs[tab]}>
      <h2>{wording.tabs[tab]}</h2>
      <p>{wording.comingSoon[tab]}</p>
    </section>
  );
};

export default ComingSoon;
