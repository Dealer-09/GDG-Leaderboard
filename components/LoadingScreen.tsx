'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import Image from 'next/image'

interface LoadingScreenProps {
  onLoadingComplete: () => void
}

export default function LoadingScreen({ onLoadingComplete }: LoadingScreenProps) {
  const loadingScreenRef = useRef<HTMLDivElement>(null)
  const loadingImageRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLDivElement>(null)
  const subtitleRef = useRef<HTMLDivElement>(null)
  const progressBarRef = useRef<HTMLDivElement>(null)
  const progressFillRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Set initial states
      gsap.set([titleRef.current, subtitleRef.current, progressBarRef.current], {
        opacity: 0,
        y: 30
      })

      gsap.set(loadingImageRef.current, {
        scale: 0.5,
        opacity: 0
      })

      // Create timeline that completes and calls onLoadingComplete
      const tl = gsap.timeline()

      // Simple, clean animations
      tl.to(loadingImageRef.current, {
        scale: 1,
        opacity: 1,
        duration: 0.6,
        ease: "power2.out"
      })
      
      tl.to(titleRef.current, {
        opacity: 1,
        y: 0,
        duration: 0.5,
        ease: "power2.out"
      }, "-=0.2")

      tl.to(subtitleRef.current, {
        opacity: 1,
        y: 0,
        duration: 0.5,
        ease: "power2.out"
      }, "-=0.3")

      tl.to(progressBarRef.current, {
        opacity: 1,
        y: 0,
        duration: 0.4,
        ease: "power2.out"
      }, "-=0.2")

      tl.to(progressFillRef.current, {
        width: "100%",
        duration: 2,
        ease: "power2.inOut"
      }, "-=0.1")

      // After animation completes, fade out and call onLoadingComplete
      tl.call(() => {
        gsap.to(loadingScreenRef.current, {
          opacity: 0,
          duration: 0.5,
          ease: "power2.inOut",
          onComplete: onLoadingComplete
        })
      }, [], "+=0.5")

    }, loadingScreenRef)

    return () => ctx.revert()
  }, [])

  return (
    <div 
      ref={loadingScreenRef}
      className="fixed inset-0 bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-purple-900 flex flex-col items-center justify-center z-50"
    >
      {/* Background particles effect */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-blue-400 rounded-full opacity-30 animate-ping"></div>
        <div className="absolute top-3/4 right-1/4 w-1 h-1 bg-purple-400 rounded-full opacity-40 animate-ping" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-1/4 left-1/3 w-1.5 h-1.5 bg-blue-300 rounded-full opacity-25 animate-ping" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center">
        {/* Loading Image with GSAP animation */}
        <div ref={loadingImageRef} className="mb-8">
          <div className="w-24 h-24 md:w-32 md:h-32 relative">
            <Image
              src="/res/Loading.png"
              alt="Loading"
              fill
              className="object-contain"
              priority
            />
          </div>
        </div>

        {/* Title */}
        <div ref={titleRef} className="text-center mb-4">
          <h1 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
            GDG On Campus Academy Of Technology
          </h1>
        </div>

        {/* Subtitle */}
        <div ref={subtitleRef} className="text-center mb-8">
          <p className="text-gray-600 dark:text-gray-400 text-sm md:text-base">
            Cloud Study Jams Progressboard
          </p>
        </div>

        {/* Progress Bar */}
        <div ref={progressBarRef} className="w-64 md:w-80">
          <div className="bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
            <div 
              ref={progressFillRef}
              className="bg-gradient-to-r from-blue-500 to-purple-600 h-full rounded-full w-0"
            ></div>
          </div>
          <p className="text-center text-xs text-gray-500 dark:text-gray-400 mt-2">
            Loading participants...
          </p>
        </div>
      </div>
    </div>
  )
}