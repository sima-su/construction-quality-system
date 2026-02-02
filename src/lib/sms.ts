import Dysmsapi20170525, * as $Dysmsapi20170525 from '@alicloud/dysmsapi20170525';
import OpenApi, * as $OpenApi from '@alicloud/openapi-client';
import * as $Util from '@alicloud/tea-util';

const ACCESS_KEY_ID = process.env.SMS_ACCESS_KEY_ID;
const ACCESS_KEY_SECRET = process.env.SMS_ACCESS_KEY_SECRET;
const SIGN_NAME = process.env.SMS_SIGN_NAME;
const TEMPLATE_CODE = process.env.SMS_TEMPLATE_CODE;

export default class SMSClient {
    static createClient(): Dysmsapi20170525 {
        let config = new $OpenApi.Config({
            accessKeyId: ACCESS_KEY_ID,
            accessKeySecret: ACCESS_KEY_SECRET,
        });
        // 外部链接地址
        config.endpoint = `dysmsapi.aliyuncs.com`;
        return new Dysmsapi20170525(config);
    }

    /**
     * 发送登录验证码
     * @param phone 手机号
     * @param code 6位验证码
     */
    static async sendVerificationCode(phone: string, code: string) {
        // 生产环境下才发送真实短信，且需配置 Key
        if (process.env.NODE_ENV !== 'production' && (!ACCESS_KEY_ID || !ACCESS_KEY_SECRET)) {
            console.log(`[DEV SMS MOCK] 验证码已发送至 ${phone}: ${code}`);
            return { success: true, mock: true };
        }

        try {
            const client = SMSClient.createClient();
            const sendSmsRequest = new $Dysmsapi20170525.SendSmsRequest({
                phoneNumbers: phone,
                signName: SIGN_NAME,
                templateCode: TEMPLATE_CODE,
                templateParam: JSON.stringify({ code: code }),
            });

            const runtime = new $Util.RuntimeOptions({});
            const response = await client.sendSmsWithOptions(sendSmsRequest, runtime);

            if (response.body?.code === 'OK') {
                return { success: true };
            } else {
                const errorMsg = response.body?.message || '未知短信接口错误';
                console.error('SMS API Error:', errorMsg);
                throw new Error(errorMsg);
            }
        } catch (error: any) {
            console.error('SMS Send Failed:', error);
            throw new Error('验证码发送失败，请联系管理员');
        }
    }
}
