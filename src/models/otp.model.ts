import mongoose from 'mongoose';

export enum OTP_FOR_APPLICATION {
  USER = 'USER',
  SHOP = 'SHOP',
}

const otpSchema = new mongoose.Schema(
  {
    orderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
        required: true,
    },
    otp: {
      type: String,
      required: true,
    },
    application: {
      type: String,
      enum: Object.values(OTP_FOR_APPLICATION),
      required: true,
    },
  },
  { timestamps: true },
);

otpSchema.index({ orderId: 1, application: 1 }, { unique: true });

export const OTP = mongoose.model("OTP", otpSchema);
