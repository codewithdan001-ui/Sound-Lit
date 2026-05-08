'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';

export default function SectionHeader({ icon: Icon, title, subtitle, href, iconGradient }) {
    return (
        <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
                {Icon && (
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${iconGradient || 'bg-gradient-to-br from-purple-500 to-indigo-600'}`}
                        style={{ boxShadow: '0 4px 16px rgba(0,0,0,0.3)' }}
                    >
                        <Icon className="text-white text-base" />
                    </div>
                )}
                <div>
                    <h2 className="text-base font-bold text-white leading-tight">{title}</h2>
                    {subtitle && <p className="text-xs text-white/35 mt-0.5">{subtitle}</p>}
                </div>
            </div>
            {href && (
                <Link href={href}>
                    <motion.span
                        whileHover={{ x: 2 }}
                        className="text-xs text-white/35 hover:text-purple-400 transition-colors flex items-center gap-1"
                    >
                        See all
                        <span className="text-[10px]">→</span>
                    </motion.span>
                </Link>
            )}
        </div>
    );
}
