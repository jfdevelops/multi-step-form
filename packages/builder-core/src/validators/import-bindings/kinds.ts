export const IMPORT_BINDING_KINDS = ['named', 'namespace', 'default'] as const;

export type ImportBindingKind = (typeof IMPORT_BINDING_KINDS)[number];
