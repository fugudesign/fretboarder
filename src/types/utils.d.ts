declare global {
  // Mui Sx
  type Sx = SxProps<Theme>;
  type Sxs = Record<string, Sx>;
  interface WithSx {
    sx?: Sx;
  }
}

export {};
