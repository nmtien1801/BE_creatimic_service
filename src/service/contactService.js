import dotenv from "dotenv";
import nodemailer from "nodemailer";

dotenv.config();

let getBodyHTMLContactEmail = (data) => {
  // Destructure đúng các thuộc tính từ object data truyền vào
  const { fullName, phone, email, consultRequest, marketingChannels } = data;

  // Xử lý nếu marketingChannels là mảng (array)
  const channelsText = Array.isArray(marketingChannels)
    ? marketingChannels.join(", ")
    : marketingChannels || "Không chọn";

  return `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; border: 1px solid #e0e0e0; border-radius: 8px; padding: 20px;">
      <h3 style="color: #0056b3; margin-top: 0;">Thông tin liên hệ mới từ: ${fullName || "Khách hàng"}</h3>
      <p><strong>Số điện thoại:</strong> ${phone || "Chưa cung cấp"}</p>
      <p><strong>Email:</strong> ${email || "Chưa cung cấp"}</p>
      <p><strong>Kênh Marketing quan tâm:</strong> ${channelsText}</p>
      <div style="background-color: #f9f9f9; padding: 12px; border-left: 4px solid #0056b3; margin: 15px 0;">
        <p style="margin: 0; font-weight: bold;">Yêu cầu tư vấn / Tin nhắn:</p>
        <p style="margin: 5px 0 0 0;">${consultRequest || "Không có nội dung"}</p>
      </div>
      <div><b>Trân trọng!</b></div>
    </div>
  `;
};

let getBodyHTMLApplyEmail = (name, email, phone) => {
  return `
        <h3>Ứng viên gửi CV</h3>
        <p><strong>Họ tên:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Số điện thoại:</strong> ${phone}</p>
        <p><strong>Gửi kèm:</strong> CV đính kèm</p>
        <div> <b>Trân trọng!</b> </div>
      `;
};

let sendApplyEmail = async (name, email, phone, file) => {
  try {
    const transporter = nodemailer.createTransport({
      host: "mail.creatimichub.vn", // Lấy ở mục Outgoing Server trong cPanel
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_APP,
        pass: process.env.EMAIL_APP_PASSWORD,
      },
      tls: {
        rejectUnauthorized: false, // Giúp tránh một số lỗi handshake trên một số server
      },
    });

    const info = await transporter.sendMail({
      from: `"Ứng tuyển viên" <${process.env.HR_EMAIL}>`,
      to: process.env.HR_EMAIL, // 👈 mail HR
      subject: "Ứng tuyển - CV đính kèm",
      html: getBodyHTMLApplyEmail(name, email, phone),
      attachments: file
        ? [
            {
              filename: file.originalname,
              content: file.buffer,
              contentType: file.mimetype,
            },
          ]
        : [],
    });

    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.log("check Err send apply email: ", error);
    return { success: false, error: error.message };
  }
};

let sendContactEmail = async (data) => {
  try {
    const { fullName, phone, email, consultRequest, marketingChannels } = data;

    const transporter = nodemailer.createTransport({
      host: "mail.cmicagency.vn", // Lấy ở mục Outgoing Server trong cPanel
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_APP,
        pass: process.env.EMAIL_APP_PASSWORD,
      },
      tls: {
        rejectUnauthorized: false, // Giúp tránh lỗi handshake trên một số server
      },
    });

    const info = await transporter.sendMail({
      from: `"Tư vấn khách hàng" <${process.env.SEND_EMAIL}>`,
      to: process.env.SEND_EMAIL,
      subject: `[LIÊN HỆ MỚI] - ${fullName} - ${phone}`,
      html: getBodyHTMLContactEmail({
        fullName,
        phone,
        email,
        consultRequest,
        marketingChannels,
      }),
    });

    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.log("check Err send contact email: ", error);
    return { success: false, error: error.message };
  }
};

export default { sendContactEmail, sendApplyEmail };
