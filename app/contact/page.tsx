'use client'

import { useState, useRef, useLayoutEffect, useEffect } from 'react'
import { motion, useInView, AnimatePresence } from 'framer-motion'
import GNB from '@/components/GNB'

const WEBHOOK_URL = 'https://discord.com/api/webhooks/1503673199236223038/JnyZaZ0GVk5IGbRlRKEwlQjpxhKs_7Va-BNx1uJHQmgvyu5dx9V3gptvcWSZ97DCk0MB'

const LESSON_TYPES = ['리플레이', '1시간', '2시간', '단기', '한달', '그룹', '티어보장', '프로양성']

const CHANNELS = [
  {
    label: 'DISCORD',
    sub: '서버 참여 후 문의',
    href: 'https://discord.com/invite/aGbf5sVv24',
  },
  {
    label: 'KAKAO',
    sub: '카카오 오픈채팅',
    href: 'https://open.kakao.com/me/dox94',
  },
]

function FadeUp({
  children,
  delay = 0,
  className = '',
  isMobile = false,
}: {
  children: React.ReactNode
  delay?: number
  className?: string
  isMobile?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  if (isMobile) return <div className={className}>{children}</div>
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.65, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export default function ContactPage() {
  const [form, setForm] = useState({
    tier: '',
    lessonType: '',
    message: '',
    discordId: '',
  })
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [copied, setCopied] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const discordInputRef = useRef<HTMLInputElement>(null)
  const [isMobile, setIsMobile] = useState(false)
  useLayoutEffect(() => { setIsMobile(window.innerWidth < 768) }, [])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  // 폼 제출 시 바로 전송하지 않고 확인 팝업을 띄움 (브라우저 required 검증은 이미 통과한 상태)
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (status === 'loading') return
    setConfirmOpen(true)
  }

  const closeConfirm = () => {
    setConfirmOpen(false)
    requestAnimationFrame(() => discordInputRef.current?.focus())
  }

  useEffect(() => {
    if (!confirmOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setConfirmOpen(false)
        requestAnimationFrame(() => discordInputRef.current?.focus())
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [confirmOpen])

  const submitForm = async () => {
    setConfirmOpen(false)
    setStatus('loading')
    const tier = form.tier
    const selectedProduct = form.lessonType
    const message = form.message
    const discordId = form.discordId
    try {
      const response = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: `📋 **새 코칭 신청이 들어왔습니다!**\n\n**티어:** ${tier}\n**희망 수업:** ${selectedProduct}\n**문의 내용:** ${message}\n**디스코드 ID:** ${discordId}`
        })
      })
      if (!response.ok) throw new Error()
      setStatus('success')
      setForm({ tier: '', lessonType: '', message: '', discordId: '' })
    } catch {
      setStatus('error')
    }
  }

  const copyDiscordId = () => {
    navigator.clipboard.writeText('dox94')
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <>
      <GNB />
      <main className="relative min-h-[100dvh] bg-[#0a0c12] overflow-hidden pt-16">
        {/* BG grid */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.12]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(0,102,255,0.06) 1px,transparent 1px),linear-gradient(90deg,rgba(0,102,255,0.06) 1px,transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />
        {/* BG glows */}
        {!isMobile && <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-[#0066ff] opacity-[0.04] blur-[130px] rounded-full pointer-events-none" />}
        {!isMobile && <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-[#0066ff] opacity-[0.03] blur-[100px] rounded-full pointer-events-none" />}

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16">

            {/* ── LEFT: CONTACT INFO ── */}
            <div>
              <FadeUp isMobile={isMobile}>
                <div className="flex items-center gap-3 mb-4">
                  <span className="w-8 h-px bg-[#0066ff]" />
                  <span className="text-xs font-bold tracking-widest text-[#0066ff] uppercase">
                   CONTACT
                  </span>
                </div>
                <h1
                  className="text-5xl sm:text-6xl font-black text-white mb-3"
                  style={{ letterSpacing: '-0.03em' }}
                >
                  REACH OUT
                </h1>
                <p
                  className="text-sm text-white/45 leading-relaxed mb-6"
                  style={{ wordBreak: 'keep-all' }}
                >
                  코칭 문의 및 수강 신청은 아래 채널 또는 신청 폼을 이용해주세요.
                </p>
              </FadeUp>

              {/* Channel list */}
              <FadeUp delay={0.1} isMobile={isMobile}>
                <div>
                  {CHANNELS.map((ch) => (
                    <a
                      key={ch.label}
                      href={ch.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between py-5 border-b border-white/[0.08] hover:border-[#0066ff]/40 transition-all duration-300"
                    >
                      <div>
                        <p className="text-[10px] font-black tracking-[0.25em] text-[#0066ff] mb-1 uppercase">
                          {ch.label}
                        </p>
                        <p className="text-base font-semibold text-white/60 group-hover:text-white transition-colors duration-300">
                          {ch.sub}
                        </p>
                      </div>
                      <span className="text-white/20 group-hover:text-[#0066ff] group-hover:translate-x-1 transition-all duration-300 text-xl">
                        →
                      </span>
                    </a>
                  ))}

                  {/* Discord ID — copy only */}
                  <div className="flex items-center justify-between py-5 border-b border-white/[0.08]">
                    <div>
                      <p className="text-[10px] font-black tracking-[0.25em] text-[#0066ff] mb-1 uppercase">
                        DISCORD ID
                      </p>
                      <p className="text-base font-semibold text-white/60 font-mono tracking-wider">
                        dox94
                      </p>
                    </div>
                    <button
                      onClick={copyDiscordId}
                      className="text-[10px] font-black tracking-widest uppercase transition-colors duration-200"
                      style={{ color: copied ? '#0066ff' : 'rgba(255,255,255,0.25)' }}
                    >
                      {copied ? 'COPIED ✓' : 'COPY'}
                    </button>
                  </div>
                </div>
              </FadeUp>
            </div>

            {/* ── RIGHT: FORM ── */}
            <FadeUp delay={0.15} isMobile={isMobile}>
              <div className="flex items-center gap-3 mb-4">
                <span className="w-8 h-px bg-[#0066ff]" />
                <span className="text-xs font-bold tracking-widest text-[#0066ff] uppercase">
                REQUEST FORM
                </span>
              </div>
              <h2
                className="text-3xl sm:text-4xl font-black text-white mb-4"
                style={{ letterSpacing: '-0.02em' }}
              >
                SEND A MESSAGE
              </h2>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* 티어 */}
                <div>
                  <label className="block text-[10px] font-bold tracking-widest text-white/35 uppercase mb-1">
                    최고 티어 / 현재 티어
                  </label>
                  <input
                    type="text"
                    name="tier"
                    value={form.tier}
                    onChange={handleChange}
                    placeholder="예) 다이아 1 / 골드 2"
                    required
                    className="w-full bg-[#0d0f18] border border-white/[0.08] text-white text-base px-4 py-2 placeholder-white/20 focus:outline-none focus:border-[#0066ff]/60 transition-colors duration-200"
                    style={{
                      clipPath: 'polygon(8px 0%,100% 0%,100% calc(100% - 8px),calc(100% - 8px) 100%,0% 100%,0% 8px)',
                      fontSize: '16px',
                    }}
                  />
                </div>

                {/* 희망 수업 유형 */}
                <div>
                  <label className="block text-[10px] font-bold tracking-widest text-white/35 uppercase mb-1">
                    희망 수업 유형
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {LESSON_TYPES.map((type) => {
                      const selected = form.lessonType === type
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setForm((prev) => ({ ...prev, lessonType: type }))}
                          className="px-3 py-2 text-xs font-bold tracking-wide transition-all duration-200"
                          style={{
                            clipPath: 'polygon(6px 0%,100% 0%,100% calc(100% - 6px),calc(100% - 6px) 100%,0% 100%,0% 6px)',
                            background: selected ? 'rgba(0,102,255,0.14)' : '#0d0f18',
                            border: `1px solid ${selected ? 'rgba(0,102,255,0.65)' : 'rgba(255,255,255,0.08)'}`,
                            color: selected ? '#0066ff' : 'rgba(255,255,255,0.38)',
                          }}
                        >
                          {type}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* 문의 내용 */}
                <div>
                  <label className="block text-[10px] font-bold tracking-widest text-white/35 uppercase mb-1">
                    문의 내용
                  </label>
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    placeholder="피드백 받고 싶은 이유 & 궁금한 사항을 자유롭게 적어주세요"
                    required
                    rows={3}
                    className="w-full bg-[#0d0f18] border border-white/[0.08] text-white text-base px-4 py-2 placeholder-white/20 focus:outline-none focus:border-[#0066ff]/60 transition-colors duration-200 resize-none"
                    style={{
                      clipPath: 'polygon(8px 0%,100% 0%,100% calc(100% - 8px),calc(100% - 8px) 100%,0% 100%,0% 8px)',
                      fontSize: '16px',
                    }}
                  />
                </div>

                {/* 디스코드 ID */}
                <div>
                  <label className="block text-[10px] font-bold tracking-widest text-white/35 uppercase mb-1">
                    디스코드 ID
                  </label>
                  <input
                    ref={discordInputRef}
                    type="text"
                    name="discordId"
                    value={form.discordId}
                    onChange={handleChange}
                    placeholder="예) player#1234"
                    required
                    className="w-full bg-[#0d0f18] border border-white/[0.08] text-white text-base px-4 py-2 placeholder-white/20 focus:outline-none focus:border-[#0066ff]/60 transition-colors duration-200"
                    style={{
                      clipPath: 'polygon(8px 0%,100% 0%,100% calc(100% - 8px),calc(100% - 8px) 100%,0% 100%,0% 8px)',
                      fontSize: '16px',
                    }}
                  />
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="w-full py-5 bg-[#0066ff] text-white font-black text-sm tracking-[0.15em] hover:bg-[#0052cc] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
                  style={{
                    clipPath: 'polygon(10px 0%,100% 0%,100% calc(100% - 10px),calc(100% - 10px) 100%,0% 100%,0% 10px)',
                    boxShadow: '0 0 28px rgba(0,102,255,0.30)',
                  }}
                >
                  {status === 'loading' ? '전송 중...' : '신청하기 →'}
                </button>

                {/* Status messages */}
                {status === 'error' && (
                  <motion.p
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-sm text-red-400/80 text-center pt-1"
                  >
                    잠시 오류가 발생했습니다. 디스코드 dox94로 직접 문의해주세요.
                  </motion.p>
                )}
              </form>
            </FadeUp>

          </div>
        </div>

        {/* Confirm popup (before submit) */}
        <AnimatePresence>
          {confirmOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
              onClick={closeConfirm}
            >
              <motion.div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="confirm-title"
                aria-describedby="confirm-desc"
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-[400px] bg-[#0d0f18] border border-[#f5c842]/30 overflow-hidden"
                style={{
                  clipPath: 'polygon(12px 0%,100% 0%,100% calc(100% - 12px),calc(100% - 12px) 100%,0% 100%,0% 12px)',
                  boxShadow: '0 0 40px rgba(245,200,66,0.15)',
                }}
              >
                {/* 상단 강조 띠 */}
                <div className="h-[6px] w-full bg-[#f5c842]" />

                <div className="px-6 pt-7 pb-6">
                  {/* 경고 아이콘 */}
                  <div
                    className="mx-auto mb-4 flex items-center justify-center rounded-full"
                    style={{ width: 52, height: 52, background: 'rgba(245,200,66,0.12)', border: '1px solid rgba(245,200,66,0.35)' }}
                  >
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#f5c842" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                      <line x1="12" y1="9" x2="12" y2="13" />
                      <line x1="12" y1="17" x2="12.01" y2="17" />
                    </svg>
                  </div>

                  <h3
                    id="confirm-title"
                    className="text-center font-black text-white mb-2"
                    style={{ fontSize: '18px', lineHeight: 1.3, letterSpacing: '-0.02em' }}
                  >
                    잠깐! 신청 전에 확인해 주세요
                  </h3>
                  <p
                    id="confirm-desc"
                    className="text-center text-white/45 leading-relaxed mb-5"
                    style={{ fontSize: '14px' }}
                  >
                    코칭 일정 조율과 안내는 모두 <span className="font-bold text-[#f5c842]">디스코드</span>로 진행돼요.
                  </p>

                  {/* 강조 박스 */}
                  <div
                    className="mb-4 bg-[#f5c842]/[0.08] border border-[#f5c842]/30"
                    style={{
                      padding: '12px',
                      clipPath: 'polygon(6px 0%,100% 0%,100% calc(100% - 6px),calc(100% - 6px) 100%,0% 100%,0% 6px)',
                    }}
                  >
                    <p className="text-center font-semibold text-white/85 leading-relaxed" style={{ fontSize: '15px' }}>
                      <svg className="inline-block align-[-3px] mr-1.5" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f5c842" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                      </svg>
                      아이디가 틀리면 연락이 닿기 힘들어<br />
                      코칭이 지연되거나 진행이 어려울 수 있습니다.
                    </p>
                  </div>

                  {/* 체크 리스트 */}
                  <ul className="space-y-2 mb-6">
                    {[
                      '아이디 철자, 숫자 등을 다시 확인해 주세요',
                      '신청 후 코치님께 친구 추가나 서버 입장을 해 두시면 훨씬 빠르게 연락받을 수 있어요',
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2 text-white/60 leading-relaxed" style={{ fontSize: '13px' }}>
                        <svg className="shrink-0 mt-[3px]" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0066ff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  {/* 버튼 */}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={closeConfirm}
                      className="flex-1 py-3.5 border border-white/15 text-white/55 font-bold text-sm tracking-wide hover:border-white/35 hover:text-white active:scale-[0.98] transition-all duration-300"
                      style={{
                        clipPath: 'polygon(6px 0%,100% 0%,100% calc(100% - 6px),calc(100% - 6px) 100%,0% 100%,0% 6px)',
                      }}
                    >
                      다시 확인하기
                    </button>
                    <button
                      type="button"
                      autoFocus
                      onClick={submitForm}
                      className="flex-1 py-3.5 bg-[#0066ff] text-white font-black text-sm tracking-wide hover:bg-[#0052cc] active:scale-[0.98] transition-all duration-300"
                      style={{
                        clipPath: 'polygon(6px 0%,100% 0%,100% calc(100% - 6px),calc(100% - 6px) 100%,0% 100%,0% 6px)',
                        boxShadow: '0 0 28px rgba(0,102,255,0.30)',
                      }}
                    >
                      확인했어요, 신청하기
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Success popup */}
        <AnimatePresence>
          {status === 'success' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
              onClick={() => setStatus('idle')}
            >
              <motion.div
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-sm bg-[#0d0f18] border border-[#0066ff]/40 px-8 py-10 text-center"
                style={{
                  clipPath: 'polygon(12px 0%,100% 0%,100% calc(100% - 12px),calc(100% - 12px) 100%,0% 100%,0% 12px)',
                  boxShadow: '0 0 40px rgba(0,102,255,0.25)',
                }}
              >
                <p className="text-base font-semibold text-white leading-relaxed">
                  신청이 완료됐습니다!<br />24시간 내 디스코드로 연락드릴게요 😊
                </p>
                <button
                  onClick={() => setStatus('idle')}
                  className="mt-6 px-6 py-2 bg-[#0066ff] text-white text-xs font-black tracking-widest uppercase hover:bg-[#0052cc] transition-colors duration-200"
                  style={{
                    clipPath: 'polygon(6px 0%,100% 0%,100% calc(100% - 6px),calc(100% - 6px) 100%,0% 100%,0% 6px)',
                  }}
                >
                  확인
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </>
  )
}
