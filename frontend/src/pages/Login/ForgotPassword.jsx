import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, CheckCircle2, ArrowLeft, ArrowRight, AlertCircle, KeyRound } from 'lucide-react';
import { authService } from '../../services/authService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';

const STEPS = { EMAIL: 1, OTP: 2, NEW_PASSWORD: 3, SUCCESS: 4 };

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(STEPS.EMAIL);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const otpRefs = [useRef(null), useRef(null), useRef(null), useRef(null)];

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authService.sendOtp(email);
      if (res.success) {
        setStep(STEPS.OTP);
        setCountdown(60);
        setTimeout(() => otpRefs[0].current?.focus(), 100);
      }
    } catch (err) {
      setError(err.message || 'Có lỗi xảy ra. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const next = [...otp];
    next[index] = value.slice(-1);
    setOtp(next);
    if (value && index < 3) otpRefs[index + 1].current?.focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs[index - 1].current?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    const next = ['', '', '', ''];
    for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
    setOtp(next);
    otpRefs[Math.min(pasted.length, 3)].current?.focus();
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    const code = otp.join('');
    if (code.length < 4) {
      setError('Vui lòng nhập đủ 4 chữ số.');
      return;
    }
    setLoading(true);
    try {
      const res = await authService.checkOtp(email, code);
      if (res.success) setStep(STEPS.NEW_PASSWORD);
    } catch (err) {
      setError(err.message || 'Mã OTP không đúng. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (countdown > 0) return;
    setError('');
    setLoading(true);
    try {
      const res = await authService.sendOtp(email);
      if (res.success) {
        setOtp(['', '', '', '']);
        setCountdown(60);
        setTimeout(() => otpRefs[0].current?.focus(), 100);
      }
    } catch (err) {
      setError(err.message || 'Không thể gửi lại mã. Thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    if (newPassword !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }
    if (newPassword.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự.');
      return;
    }
    setLoading(true);
    try {
      const res = await authService.verifyOtpAndReset({
        email,
        otp: otp.join(''),
        newPassword,
        confirmPassword,
      });
      if (res.success) setStep(STEPS.SUCCESS);
    } catch (err) {
      setError(err.message || 'Đặt lại mật khẩu thất bại.');
      if (err.message?.includes('OTP')) setStep(STEPS.OTP);
    } finally {
      setLoading(false);
    }
  };

  const stepMeta = {
    [STEPS.EMAIL]: { title: 'Quên mật khẩu', sub: 'Nhập địa chỉ email đã đăng ký để nhận mã OTP' },
    [STEPS.OTP]: { title: 'Xác thực mã OTP', sub: `Mã 4 chữ số đã được gửi đến ${email}` },
    [STEPS.NEW_PASSWORD]: { title: 'Tạo mật khẩu mới', sub: 'Thiết lập mật khẩu mới cho tài khoản của bạn' },
    [STEPS.SUCCESS]: { title: 'Đổi mật khẩu thành công!', sub: 'Bạn có thể đăng nhập bằng mật khẩu mới ngay bây giờ' },
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/60 p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <KeyRound className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">{stepMeta[step].title}</h1>
          <p className="text-sm text-muted-foreground">{stepMeta[step].sub}</p>
        </div>

        <Card className="shadow-lg border-border/80">
          <CardHeader className="pb-4">
            {/* Stepper */}
            <div className="flex items-center justify-center gap-2">
              {[1, 2, 3].map((s) => (
                <div key={s} className="flex items-center">
                  <div
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                      step > s
                        ? 'bg-emerald-600 text-white'
                        : step === s
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {step > s ? '✓' : s}
                  </div>
                  {s < 3 && (
                    <div className={`mx-2 h-0.5 w-10 rounded ${step > s ? 'bg-emerald-600' : 'bg-border'}`} />
                  )}
                </div>
              ))}
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {step === STEPS.EMAIL && (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Địa chỉ Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="name@hnue.edu.vn"
                      className="pl-9 h-10"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      autoFocus
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full h-10" disabled={loading}>
                  {loading ? 'Đang gửi mã...' : 'Gửi mã xác thực'}
                </Button>
              </form>
            )}

            {step === STEPS.OTP && (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div className="flex justify-center gap-3" onPaste={handleOtpPaste}>
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      ref={otpRefs[i]}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(i, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(i, e)}
                      className="h-12 w-11 sm:h-14 sm:w-12 rounded-lg border border-input bg-background text-center text-xl sm:text-2xl font-bold shadow-xs focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  ))}
                </div>

                <div className="text-center text-sm">
                  {countdown > 0 ? (
                    <span className="text-muted-foreground">
                      Gửi lại mã sau <strong className="text-foreground">{countdown}s</strong>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={loading}
                      className="font-medium text-primary hover:underline cursor-pointer"
                    >
                      Gửi lại mã OTP
                    </button>
                  )}
                </div>

                <Button type="submit" className="w-full h-10" disabled={otp.join('').length < 4 || loading}>
                  {loading ? 'Đang xác thực...' : 'Xác nhận mã'}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full"
                  onClick={() => {
                    setStep(STEPS.EMAIL);
                    setError('');
                  }}
                >
                  <ArrowLeft className="h-4 w-4" />
                  Thay đổi email
                </Button>
              </form>
            )}

            {step === STEPS.NEW_PASSWORD && (
              <form onSubmit={handleResetPassword} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="newPassword">Mật khẩu mới</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="newPassword"
                      type={showNew ? 'text' : 'password'}
                      placeholder="Ít nhất 6 ký tự"
                      className="pl-9 pr-10 h-10"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew((p) => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground cursor-pointer"
                    >
                      {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Xác nhận mật khẩu mới</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="confirmPassword"
                      type={showConfirm ? 'text' : 'password'}
                      placeholder="Nhập lại mật khẩu mới"
                      className="pl-9 pr-10 h-10"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((p) => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground cursor-pointer"
                    >
                      {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <Button type="submit" className="w-full h-10" disabled={loading}>
                  {loading ? 'Đang cập nhật...' : 'Đặt lại mật khẩu'}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full"
                  onClick={() => {
                    setStep(STEPS.OTP);
                    setError('');
                  }}
                >
                  <ArrowLeft className="h-4 w-4" />
                  Quay lại nhập mã
                </Button>
              </form>
            )}

            {step === STEPS.SUCCESS && (
              <div className="flex flex-col items-center text-center py-4 space-y-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <p className="text-sm text-muted-foreground">
                  Mật khẩu tài khoản của bạn đã được cập nhật thành công.
                </p>
                <Button className="w-full h-10" onClick={() => navigate('/login')}>
                  Đăng nhập ngay
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            )}

            {step !== STEPS.SUCCESS && (
              <div className="pt-2 text-center text-sm text-muted-foreground">
                Đã nhớ mật khẩu?{' '}
                <Link to="/login" className="font-medium text-primary hover:underline">
                  Quay về đăng nhập
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ForgotPassword;
