/* eslint-disable @typescript-eslint/indent */
export enum QueueType {
  //   SUBSCRIPTION_WEBHOOK = 'subscription-webhook',
  //   BIOMETRIC_DEVICE_PURCHASE_WEBHOOK = 'biometric-device-purchase-webhook',
  //   EXTRA_LICENSE_PURCHASE_WEBHOOK = 'extra-license-purchase-webhook',
  //   SUBSCRIPTION_RENEWAL = 'subscription-renewal-queue',
  //   WORKFLOW = 'workflow',
  //   LOAN_GUARANTOR = 'loan-guarantor',
  MESSAGES = 'messages',
  JOB_REQUEST = 'job_request',
  TestQueue = 'test_queue',
  SHARE_INVOICE_VIA_EMAIL = 'share-invoice-via-email',
  //   AUTO_SWITCH_TO_LIVE_MODE = 'auto-switch-to-live-mode',
  //   AUTO_SWITCH_TO_LIVE_MODE_NOTIFICATION = 'auto-switch-to-live-mode-notification',
  //   EMPLOYEE_BULK_CREATE = 'employee-bulk-create',
}

export type QueueTypeWithHandler = Exclude<QueueType, QueueType.MESSAGES | QueueType.JOB_REQUEST>;
