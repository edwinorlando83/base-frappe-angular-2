export interface Document {
  name: string;
  owner: string;
  creation: Date;
  modified: Date;
  modifiedBy: string;
  docstatus: 0 | 1 | 2; // 0=Draft, 1=Submitted, 2=Cancelled
  parent?: string;
  parentfield?: string;
  parenttype?: string;
  idx?: number;
  doctype: string;
}

export interface DocType {
  name: string;
  module: string;
  description?: string;
  isSubmittable: boolean;
  isSingle: boolean;
  isTree: boolean;
  isTable: boolean;
  fields: DocField[];
  permissions: DocPerm[];
  actions: DocAction[];
}

export interface DocField {
  fieldname: string;
  label: string;
  fieldtype: string;
  options?: string;
  default?: string;
  description?: string;
  reqd?: boolean;
  unique?: boolean;
  hidden?: boolean;
  readOnly?: boolean;
  length?: number;
  precision?: number;
  dependsOn?: string;
  mandatoryDependsOn?: string;
  readOnlyDependsOn?: string;
  inListView?: boolean;
  inStandardFilter?: boolean;
  inGlobalSearch?: boolean;
  columns?: number;
}

export interface DocPerm {
  role: string;
  permlevel: number;
  read?: boolean;
  write?: boolean;
  create?: boolean;
  delete?: boolean;
  submit?: boolean;
  cancel?: boolean;
  amend?: boolean;
  match?: string;
}

export interface DocAction {
  label: string;
  action: string;
  group?: string;
  condition?: string;
  allowOnSubmit?: boolean;
  custom?: boolean;
}

export interface Comment {
  name: string;
  commentType: 'Comment' | 'Like' | 'Info' | 'Label';
  commentEmail?: string;
  subject?: string;
  content: string;
  referenceName: string;
  referenceDoctype: string;
  creation: Date;
  owner: string;
  modified: Date;
  modifiedBy: string;
}

export interface Attachment {
  name: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  contentHash?: string;
  isPrivate: boolean;
  folder?: string;
  attachedToName?: string;
  attachedToDoctype?: string;
  attachedToField?: string;
  creation: Date;
  owner: string;
  modified: Date;
  modifiedBy: string;
}

export interface Version {
  name: string;
  refDoctype: string;
  docname: string;
  data: Record<string, any>;
  owner: string;
  creation: Date;
}

export interface WorkflowState {
  name: string;
  state: string;
  docStatus: 0 | 1 | 2;
  allowEdit: string;
  updateField?: string;
  updateValue?: string;
  isOptionalState: boolean;
  nextActionEmailTemplate?: string;
}

export interface WorkflowTransition {
  name: string;
  workflow: string;
  state: string;
  action: string;
  nextState: string;
  allowed: string;
  condition?: string;
  allowSelfApproval: boolean;
  nextActionEmailTemplate?: string;
}