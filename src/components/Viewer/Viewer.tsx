import clsx from 'clsx';
import { CSSProperties, FC } from 'react';
import { useAppContext } from 'src/contexts/appContext';
import Neck from './components/Neck';
import Notes from './components/Notes';
import css from './Viewer.module.css';

const Viewer: FC = () => {
  const { tuning, wood } = useAppContext();

  return (
    <div
      className={clsx('viewer', css.viewer)}
      data-wood={wood}
      style={{ '--strings': tuning.notes.length } as CSSProperties}
    >
      <Neck />
      <Notes />
    </div>
  );
};

export default Viewer;
