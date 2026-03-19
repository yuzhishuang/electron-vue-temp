export type IUiParamType = 'confirm'

export interface IUiParam {
  id: string
  type: IUiParamType
  params: any
  isDestroyed: boolean
  index: number
}

export interface IUiResult {
  ok: boolean
  value?: any
}

export type ICallback = (result: IUiResult) => void

export interface IConfirmParams {
  title?: string
  content?: string
  okText?: string
  cancelText?: string
}
