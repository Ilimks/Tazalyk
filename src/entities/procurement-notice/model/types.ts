export type NoticeKind = 'quotation' | 'commercial' | 'tender' | 'two_stage' | 'auction';
export type NoticeCategory = 'goods' | 'works' | 'services';
export type NoticeSubmission = 'email' | 'paper' | 'email_paper';
export type NoticeStageKind = 'protocol' | 'results' | 'contract' | 'execution';
export type NoticeState = 'accepting' | 'review' | 'republished' | 'cancelled' | NoticeStageKind;
export type NoticeFilter = 'all' | 'open' | 'closed' | 'cancelled';

export interface NoticeAttachment {
    name: string;
    url: string;
    size: number;
}

export interface NoticeStage {
    kind: NoticeStageKind;
    note: string;
    attachments: NoticeAttachment[];
    published_at: string;
    updated_at: string;
}

export interface ProcurementNotice {
    id: number;
    title: string;
    kind: NoticeKind;
    category: NoticeCategory;
    deadline: string;
    description: string;
    submission: NoticeSubmission;
    contacts: string;
    attachments: NoticeAttachment[];
    status: 'published' | 'cancelled';
    state: NoticeState;
    published_at: string | null;
    cancelled_at: string | null;
    cancel_reason: string;
    previous: number | null;
    republished_as: number | null;
    stages: NoticeStage[];
    created_at: string;
    updated_at: string;
}
