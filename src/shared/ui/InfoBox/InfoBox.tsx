import { Info, type LucideIcon } from 'lucide-react';
import styles from './InfoBox.module.scss';

interface InfoBoxProps {
    title: string;
    text?: string;
    items?: string[];
    ordered?: boolean;
    icon?: LucideIcon;
    headingLevel?: 'h2' | 'h3';
}

export const InfoBox: React.FC<InfoBoxProps> = ({ title, text, items, ordered = false, icon: Icon = Info, headingLevel = 'h2' }) => {
    const Heading = headingLevel;
    const List = ordered ? 'ol' : 'ul';

    return (
        <div data-reveal suppressHydrationWarning className={styles.infoBox}>
            <div className={styles.infoBoxIcon}>
                <Icon aria-hidden />
            </div>
            <div className={styles.infoBoxContent}>
                <Heading>{title}</Heading>
                {text && <p>{text}</p>}
                {items && items.length > 0 && (
                    <List className={ordered ? styles.ordered : undefined}>
                        {items.map((item) => (
                            <li key={item}>{item}</li>
                        ))}
                    </List>
                )}
            </div>
        </div>
    )
}
