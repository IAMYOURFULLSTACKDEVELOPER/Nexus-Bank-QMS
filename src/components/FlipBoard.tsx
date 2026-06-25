import './FlipBoard.css';

interface FlipBoardProps {
  value: string;
  flash?: boolean;
}

export function FlipBoard({ value, flash = false }: FlipBoardProps) {
  return (
    <div className={`flipboard ${flash ? 'is-flashing' : ''}`}>
      {value.split('').map((char, i) => (
        <div className="flipboard__digit" key={i}>
          {char}
        </div>
      ))}
    </div>
  );
}
