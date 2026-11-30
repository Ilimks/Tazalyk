import styles from './PlainText.module.scss';

type Block = { type: 'paragraph'; text: string } | { type: 'list'; ordered: boolean; items: string[] };

const MARKER = /^\s*(?:(\d{1,2})[.)]|[-–—•*])\s+/;

export const toBlocks = (text: string): Block[] => {
    const blocks: Block[] = [];
    text.split(/\r?\n/).forEach((raw) => {
        const line = raw.trim();
        if (!line) return;
        const marker = MARKER.exec(line);
        if (!marker) {
            blocks.push({ type: 'paragraph', text: line });
            return;
        }
        const item = line.slice(marker[0].length).trim();
        const ordered = Boolean(marker[1]);
        const last = blocks[blocks.length - 1];
        if (last?.type === 'list' && last.ordered === ordered) last.items.push(item);
        else blocks.push({ type: 'list', ordered, items: [item] });
    });
    return blocks;
};

interface PlainTextProps {
    text: string;
    className?: string;
}

export const PlainText: React.FC<PlainTextProps> = ({ text, className = '' }) => (
    <div className={`${styles.text} ${className}`}>
        {toBlocks(text).map((block, index) => {
            if (block.type === 'paragraph') return <p key={index}>{block.text}</p>;
            const List = block.ordered ? 'ol' : 'ul';
            return (
                <List key={index}>
                    {block.items.map((item, itemIndex) => (
                        <li key={itemIndex}>{item}</li>
                    ))}
                </List>
            );
        })}
    </div>
);
