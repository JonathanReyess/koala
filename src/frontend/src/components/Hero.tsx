import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Globe } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

const JumpyText = ({
  text,
  indexOffset = 0,
}: {
  text: string;
  indexOffset?: number;
}) => {
  const shouldReduceMotion = useReducedMotion();
  return (
    <>
      {text.split("").map((char, i) =>
        char === " " ? (
          <span key={i} className="inline-block">
            &nbsp;
          </span>
        ) : (
          <motion.span
            key={i}
            className="inline-block cursor-default"
            animate={shouldReduceMotion ? {} : { y: [0, -12, 0] }}
            transition={{
              delay: (indexOffset + i) * 0.04,
              duration: 0.5,
              ease: [0.22, 1, 0.36, 1],
            }}
            whileHover={
              shouldReduceMotion
                ? {}
                : {
                    y: -10,
                    transition: { type: "spring", stiffness: 500, damping: 12 },
                  }
            }
          >
            {char}
          </motion.span>
        ),
      )}
    </>
  );
};

interface HeroProps {
  onStartLearning: () => void;
  onOpenDictionary?: () => void;
}

export const Hero = ({ onStartLearning, onOpenDictionary }: HeroProps) => {
  const shouldReduceMotion = useReducedMotion();
  const [isKorean, setIsKorean] = useState(false);
  const [isWiggling, setIsWiggling] = useState(false);
  const textVariants = shouldReduceMotion
    ? { initial: {}, animate: {}, exit: {} }
    : {
        initial: { opacity: 0, y: 5 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -5 },
      };

  const transitionConfig = shouldReduceMotion
    ? { duration: 0 }
    : { duration: 0.6, ease: [0.4, 0, 0.2, 1] as const };

  const toggleLanguage = () => setIsKorean((prev) => !prev);

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-background">
      {/* Header */}
      <header className="w-full flex items-center justify-end px-6 md:px-12 py-4 absolute top-0 left-0 z-50 bg-transparent">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            onClick={toggleLanguage}
            className="rounded-full flex items-center gap-2"
            aria-label={isKorean ? "Switch to English" : "Switch to Korean"}
          >
            <Globe className="size-7" />
            <span className="text-base font-semibold tracking-wide">
              {isKorean ? "KOR" : "ENG"}
            </span>
          </Button>

          {/* <Button
            variant="ghost"
            onClick={() => navigate("/login")}
            className="rounded-full"
          >
            {isKorean ? "로그인" : "Log in"}
          </Button>
          <Button
            variant="default"
            onClick={() => navigate("/signup")}
            className="rounded-full"
          >
            {isKorean ? "가입하기" : "Sign up"}
          </Button> */}
        </div>
      </header>

      {/* Main Content: koala on the left, brand and headline on the right */}
      <main className="flex-1 grid md:grid-cols-2 xl:grid-cols-[1.15fr_1fr] items-center gap-6 md:gap-20 w-full max-w-7xl mx-auto px-6 md:px-12 pt-20 pb-10">
        <div className="relative justify-self-center">
          <img
            src="/koala_plush.webp"
            width={758}
            height={839}
            alt=""
            aria-hidden="true"
            className="relative w-auto h-auto max-w-full max-h-[37vh] md:max-h-[82vh] select-none pointer-events-none"
          />
        </div>

        <div className="w-full max-w-2xl justify-self-center text-center">
          <img
            src="/koala_wordmark.svg"
            width={406}
            height={131}
            alt="Koala - Korean Sign Language Learning"
            className="mx-auto mb-8 md:mb-10 h-16 md:h-20 w-auto"
          />

          {/* Animated Heading */}
          <h1
            className="text-[2.75rem] md:text-5xl lg:text-6xl xl:text-7xl font-semibold tracking-tight leading-[1.15] mb-5 relative"
            lang={isKorean ? "ko" : "en"}
          >
            <span className="invisible block" aria-hidden="true">
              Learn Korean
              <br />
              Sign Language
            </span>

            <AnimatePresence mode="wait">
              <motion.span
                key={isKorean ? "kr" : "en"}
                variants={textVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="absolute inset-0 flex flex-col items-center justify-center"
                transition={transitionConfig}
                aria-live="polite"
              >
                {isKorean ? (
                  <>
                    <span>
                      <JumpyText text="한국 수어" indexOffset={0} />
                    </span>
                    <span>
                      <JumpyText
                        text="배우기"
                        indexOffset={"한국 수어".length}
                      />
                    </span>
                  </>
                ) : (
                  <>
                    <span>
                      <JumpyText text="Learn Korean" indexOffset={0} />
                    </span>
                    <span>
                      <JumpyText
                        text="Sign Language"
                        indexOffset={"Learn Korean".length}
                      />
                    </span>
                  </>
                )}
              </motion.span>
            </AnimatePresence>
          </h1>

          {/* Animated Subtext */}
          <div
            className="text-xl lg:text-2xl text-gray-600 dark:text-gray-400 font-normal mb-8 max-w-lg xl:max-w-xl mx-auto leading-relaxed relative"
            lang={isKorean ? "ko" : "en"}
          >
            <span className="invisible block" aria-hidden="true">
              Build your skills through interactive practice with real-time
              feedback.
            </span>

            <AnimatePresence mode="wait">
              <motion.p
                key={isKorean ? "kr-p" : "en-p"}
                variants={textVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="absolute inset-0 flex items-center justify-center"
                transition={{
                  ...transitionConfig,
                  delay: shouldReduceMotion ? 0 : 0.05,
                }}
                aria-live="polite"
              >
                {isKorean
                  ? "실시간 피드백과 함께하는 인터랙티브 연습으로 실력을 키워보세요."
                  : "Build your skills through interactive practice with real-time feedback."}
              </motion.p>
            </AnimatePresence>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-6">
            <motion.div
              animate={
                isWiggling && !shouldReduceMotion
                  ? { rotate: [0, -6, 6, 0] }
                  : { rotate: 0 }
              }
              transition={{ duration: 0.5, ease: "easeInOut" }}
              onHoverStart={() => {
                if (!shouldReduceMotion) setIsWiggling(true);
              }}
              onAnimationComplete={() => setIsWiggling(false)}
            >
              <Button
                size="lg"
                onClick={onStartLearning}
                className="w-full sm:w-auto h-16 px-16 rounded-full text-xl [&_svg]:size-6"
              >
                {isKorean ? "연습하기" : "Practice"}
                <ArrowRight className="ml-2" aria-hidden="true" />
              </Button>
            </motion.div>
          </div>
        </div>
      </main>

      <footer
        className="absolute bottom-3 inset-x-0 px-6 text-center font-serif text-xs text-gray-500 dark:text-gray-400"
        lang={isKorean ? "ko" : "en"}
      >
        © 2026 Koala · {isKorean ? "제작: " : "Built by "}
        <a
          href="https://jonathanreyes.dev"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:text-foreground"
        >
          Jonathan Reyes
        </a>
      </footer>
    </div>
  );
};
