import Box from '@mui/material/Box';
import { FC } from 'react';
import clsx from 'clsx';
import sx from '../Viewer.styles';
import { useAppContext } from 'src/contexts/appContext';

const Neck: FC = () => {
  const { config, geometry } = useAppContext();
  const { stringPositions, fretPositions } = geometry;

  const fingerboard = (
    <rect
      className="fingerboard"
      x={fretPositions[0]}
      y="0"
      width={fretPositions[fretPositions.length - 1]}
      height={config.board.height}
    />
  );

  const frets = fretPositions.map((pos, i) => {
    return (
      <line
        className={clsx('fret', { nut: !i })}
        key={`fret-${i}`}
        id={`fret-${i}`}
        x1={pos}
        y1="0"
        x2={pos}
        y2={config.board.height}
        strokeWidth={config[!i ? 'nut' : 'frets'].width}
      />
    );
  });

  const strings = stringPositions.map((pos, i) => {
    return (
      <line
        className="string"
        key={`string-${i}`}
        id={`string-${i}`}
        x1={fretPositions[0] - 15}
        y1={pos}
        x2={config.board.width}
        y2={pos}
        strokeWidth={config.strings.sizes[i]}
      />
    );
  });

  return (
    <Box className="neck" sx={sx.neck}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 ${config.board.width} ${config.board.height}`}
        width={`${config.board.width}`}
        height={`${config.board.height}`}
      >
        {fingerboard}
        {frets}
        {strings}
      </svg>
    </Box>
  );
};

export default Neck;
