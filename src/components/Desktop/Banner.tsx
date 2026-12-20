import { FC } from 'react';
import { modes } from 'src/config/modes';
import { neckTypes } from 'src/config/necks';
import { orientations } from 'src/config/neckSettings';
import { baseNotes } from 'src/config/notes';
import { useAppContext } from 'src/contexts/appContext';
import { displayNote, scaleTitle, tuningNotes } from 'src/lib/labels';
import { Tab } from './icons';
import css from './Banner.module.css';

/**
 * Bandeau (niveau instrument : instrument, accordage, orientation ; titre de la gamme) et volet
 * accroché dessous (niveau musique : tonique, gamme), repliable par sa poignée. Hors du manche : le
 * nom de la fonctionnalité en titre, sans volet.
 */
const Banner: FC<{ tab: Tab }> = ({ tab }) => {
  const {
    wording,
    type,
    setType,
    tunings,
    tuning,
    setTuning,
    lefty,
    setLefty,
    tonic,
    setTonic,
    mode,
    setMode,
    drawerOpen,
    setDrawerOpen,
  } = useAppContext();
  const onNeck = tab === 'neck';
  const tuningId = Object.keys(tunings).find((id) => tunings[id].name === tuning.name) ?? '';

  return (
    <div className={css.root}>
      <header className={css.banner}>
        <div className={css.photo} style={{ backgroundImage: `url("/images/${type}-bg.png")` }} />
        <div className={css.heading}>
          <div className={css.pickers}>
            <select
              className={css.select}
              aria-label={wording.form.instrument}
              value={type}
              onChange={(e) => setType(e.target.value as NeckType)}
            >
              {neckTypes.map((neck) => (
                <option key={neck} value={neck}>
                  {wording.instrument[neck]}
                </option>
              ))}
            </select>
            <select
              className={`${css.select} ${css.tuning}`}
              aria-label={wording.form.tuning}
              value={tuningId}
              onChange={(e) => setTuning(tunings[e.target.value])}
            >
              {Object.entries(tunings).map(([id, t]) => (
                <option key={id} value={id}>
                  {/* Liste en deux lignes là où le select est personnalisable ; ailleurs, texte seul */}
                  <span className={css.tuningName}>{t.name}</span>
                  <span className={css.tuningSep}> · </span>
                  <span className={css.tuningNotes}>{tuningNotes(t.notes)}</span>
                </option>
              ))}
            </select>
            <select
              className={css.select}
              aria-label={wording.form.orientation}
              value={lefty ? 'left' : 'right'}
              onChange={(e) => setLefty(e.target.value === 'left')}
            >
              {orientations.map((o) => (
                <option key={o} value={o}>
                  {wording.orientation[o]}
                </option>
              ))}
            </select>
          </div>
          <h1 className={css.title}>
            {onNeck ? scaleTitle(tonic, mode, wording.modes) : wording.tabs[tab]}
          </h1>
        </div>
      </header>
      {onNeck && drawerOpen && (
        <section id="scale-drawer" className={css.drawer} aria-label={wording.form.scale}>
          <div className={css.field}>
            <span className={css.label}>{wording.form.tonic}</span>
            <div role="group" aria-label={wording.form.tonic} className={css.tonics}>
              {baseNotes.map((note) => (
                <button
                  key={note}
                  type="button"
                  className={css.tonic}
                  aria-pressed={note === tonic}
                  onClick={() => setTonic(note)}
                >
                  {displayNote(note)}
                </button>
              ))}
            </div>
          </div>
          <label className={css.field}>
            <span className={css.label}>{wording.form.scale}</span>
            <select
              className={`${css.select} ${css.scale}`}
              value={mode}
              onChange={(e) => setMode(e.target.value as typeof mode)}
            >
              {modes.map((m) => (
                <option key={m} value={m}>
                  {wording.modes[m]}
                </option>
              ))}
            </select>
          </label>
        </section>
      )}
      {onNeck && (
        <button
          type="button"
          className={css.handle}
          aria-controls="scale-drawer"
          aria-expanded={drawerOpen}
          aria-label={drawerOpen ? wording.form.collapseDrawer : wording.form.expandDrawer}
          title={drawerOpen ? wording.form.collapseDrawer : wording.form.expandDrawer}
          onClick={() => setDrawerOpen((open) => !open)}
        >
          <span aria-hidden="true" />
        </button>
      )}
    </div>
  );
};

export default Banner;
