'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars, Sparkles, Float } from '@react-three/drei';
import { useKingdom } from '../lib/store';
import { useAudio } from '../hooks/useAudio';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { CandleFlameShader, VolumetricLightShader } from '../styles/shaders';

// --- SUB-SCENE 1: CANDLE INTRO ---
const CandleIntroScene = ({ onIntroComplete }) => {
  const { playSound } = useAudio();
  const flameRef = useRef(null);
  const [lit, setLit] = useState(false);

  useFrame(({ clock }) => {
    if (flameRef.current) {
      flameRef.current.uniforms.uTime.value = clock.getElapsedTime();
    }
  });

  const handleCandleClick = () => {
    if (lit) return;
    setLit(true);
    playSound('sparkle');
    setTimeout(() => {
      playSound('chime');
      onIntroComplete();
    }, 1800);
  };

  return (
    <group position={[0, -1, 0]}>
      {/* Candle Base */}
      <mesh position={[0, -0.2, 0]}>
        <cylinderGeometry args={[0.8, 1.0, 0.15, 32]} />
        <meshStandardMaterial color="#d4af37" metalness={0.8} roughness={0.2} />
      </mesh>
      
      {/* Pillar Candle */}
      <mesh position={[0, 1.0, 0]}>
        <cylinderGeometry args={[0.25, 0.3, 2.0, 32]} />
        <meshStandardMaterial color="#fa3c92" roughness={0.3} metalness={0.1} />
      </mesh>

      {/* Wick */}
      <mesh position={[0, 2.1, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.2, 8]} />
        <meshStandardMaterial color="#333" />
      </mesh>

      {!lit && (
        <mesh position={[0, 2.3, 0]} onClick={handleCandleClick} className="cursor-pointer">
          <sphereGeometry args={[0.4, 16, 16]} />
          <meshBasicMaterial color="#ffd700" wireframe transparent opacity={0.3} />
        </mesh>
      )}

      {lit && (
        <group>
          <mesh position={[0, 2.5, 0]}>
            <sphereGeometry args={[0.18, 32, 32]} />
            <shaderMaterial
              ref={flameRef}
              vertexShader={CandleFlameShader.vertexShader}
              fragmentShader={CandleFlameShader.fragmentShader}
              uniforms={{ uTime: { value: 0 } }}
              transparent
              depthWrite={false}
            />
          </mesh>

          <mesh position={[0, 2.5, 0]}>
            <sphereGeometry args={[1.0, 32, 32]} />
            <shaderMaterial
              vertexShader={VolumetricLightShader.vertexShader}
              fragmentShader={VolumetricLightShader.fragmentShader}
              uniforms={{
                uColor: { value: new THREE.Color('#ffaa44') },
                uTime: { value: 0 }
              }}
              transparent
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}
    </group>
  );
};


// --- SUB-SCENE 2: BALLOON SKY ---
const BalloonSkyScene = ({ onSelectMemory }) => {
  const { playSound } = useAudio();
  const { quality, milestones } = useKingdom();
  const count = quality === 'mobile' ? 12 : 25;
  const balloonsRef = useRef([]);

  useFrame(({ clock }) => {
    balloonsRef.current.forEach((b, idx) => {
      if (b) {
        const time = clock.getElapsedTime() + idx * 10;
        b.position.y += Math.sin(time) * 0.005;
        b.rotation.z = Math.sin(time * 0.5) * 0.05;
      }
    });
  });

  const triggerBalloon = (idx) => {
    playSound('pop');
    // Map balloons to milestones so actual user photos show up!
    const milestone = milestones[idx % milestones.length];
    onSelectMemory(milestone.photoUrl, milestone.title, milestone.description);
  };

  return (
    <group>
      <Sparkles count={50} scale={15} size={1.5} color="#00f2fe" />
      {Array.from({ length: count }).map((_, idx) => {
        const x = (Math.random() - 0.5) * 16;
        const y = Math.random() * 6 - 1;
        const z = (Math.random() - 0.5) * 12 - 4;
        const color = ['#fa3c92', '#8c4ff2', '#00f2fe', '#fbc531', '#39ff14'][idx % 5];
        const scale = 0.5 + Math.random() * 0.4;

        return (
          <group 
            key={idx} 
            position={[x, y, z]} 
            ref={el => { if (el) balloonsRef.current[idx] = el; }}
            onClick={() => triggerBalloon(idx)}
            className="cursor-pointer"
          >
            <mesh scale={[scale, scale * 1.3, scale]}>
              <sphereGeometry args={[0.6, 32, 32]} />
              <meshStandardMaterial color={color} roughness={0.15} />
            </mesh>
            <mesh position={[0, -scale * 1.3, 0]}>
              <coneGeometry args={[0.08, 0.15, 8]} />
              <meshStandardMaterial color={color} />
            </mesh>
            <mesh position={[0, -scale * 1.3 - 0.8, 0]}>
              <cylinderGeometry args={[0.005, 0.005, 1.5, 8]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.3} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};


// --- SUB-SCENE 3: INTERACTIVE MILESTONE GIFTS ---
const MemoryGiftBoxesScene = ({ onOpenGift }) => {
  const { playSound } = useAudio();
  const { milestones } = useKingdom();
  const groupRef = useRef(null);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = clock.getElapsedTime() * 0.15;
    }
  });

  const handleBoxClick = (m) => {
    playSound('open');
    playSound('confetti');
    onOpenGift(m.photoUrl, m.title, m.description);
  };

  return (
    <group ref={groupRef}>
      {milestones.slice(0, 6).map((m, idx) => {
        const angle = (idx / 6) * Math.PI * 2;
        const x = Math.cos(angle) * 4;
        const z = Math.sin(angle) * 4;
        const y = Math.sin(idx * 1.5) * 0.5;
        const boxColor = ['#fa3c92', '#8c4ff2', '#00f2fe', '#fbc531', '#39ff14'][idx % 5];

        return (
          <group key={m.id} position={[x, y, z]} onClick={() => handleBoxClick(m)} className="cursor-pointer">
            <Float floatIntensity={1.2} rotationIntensity={1.2}>
              <mesh>
                <boxGeometry args={[1.1, 1.1, 1.1]} />
                <meshStandardMaterial color={boxColor} roughness={0.3} />
              </mesh>
              <mesh position={[0, 0, 0]}>
                <boxGeometry args={[1.12, 1.12, 0.12]} />
                <meshStandardMaterial color="#ffd700" roughness={0.1} />
              </mesh>
              <mesh position={[0, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                <boxGeometry args={[1.12, 1.12, 0.12]} />
                <meshStandardMaterial color="#ffd700" roughness={0.1} />
              </mesh>
            </Float>
          </group>
        );
      })}
    </group>
  );
};


// --- SUB-SCENE 4: CANDY CELEBRATION LAND ---
const CandyLandScene = () => {
  return (
    <group position={[0, -2, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#fa3c92" roughness={0.8} />
      </mesh>
      <mesh position={[-6, 1, -8]}>
        <sphereGeometry args={[3, 32, 16]} />
        <meshStandardMaterial color="#4a2711" roughness={0.4} />
      </mesh>
      <mesh position={[0, -0.05, 0]}>
        <cylinderGeometry args={[1.5, 1.5, 25, 32]} />
        <meshStandardMaterial color="#00f2fe" roughness={0.2} />
      </mesh>
    </group>
  );
};


// --- SUB-SCENE 5: MEMORY TIMELINE ---
const MemoryTimelineScene = ({ onSelectMonth }) => {
  const { milestones } = useKingdom();
  const groupRef = useRef(null);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = clock.getElapsedTime() * 0.05;
    }
  });

  return (
    <group ref={groupRef}>
      {milestones.map((m, idx) => {
        const angle = (idx / 12) * Math.PI * 2;
        const radius = 4.8;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const y = (idx - 6) * 0.5;

        return (
          <group key={m.id} position={[x, y, z]} onClick={() => onSelectMonth(m)} className="cursor-pointer">
            <Float floatIntensity={0.8} rotationIntensity={0.8}>
              <mesh position={[0, -0.15, 0]}>
                <cylinderGeometry args={[0.7, 0.8, 0.3, 16]} />
                <meshStandardMaterial color="#8c4ff2" roughness={0.6} />
              </mesh>
              <mesh position={[0, -0.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.6, 0.7, 32]} />
                <meshBasicMaterial color="#00f2fe" side={THREE.DoubleSide} transparent opacity={0.6} />
              </mesh>
              <mesh position={[0, 0.4, 0]}>
                <boxGeometry args={[0.3, 0.3, 0.3]} />
                <meshStandardMaterial color="#ffd700" metalness={0.8} />
              </mesh>
            </Float>
          </group>
        );
      })}
    </group>
  );
};


// --- SUB-SCENE 6: FAMILY GALLERY ---
const FamilyWallScene = ({ onSelectMember }) => {
  const { familyMembers } = useKingdom();

  return (
    <group>
      {familyMembers.map((f, idx) => {
        const x = (idx - 1) * 3.5;
        const y = Math.sin(idx * 2) * 0.2;
        const z = -Math.abs(idx - 1) * 0.8;

        return (
          <group key={f.id} position={[x, y, z]} onClick={() => onSelectMember(f)} className="cursor-pointer">
            <Float floatIntensity={1.2}>
              <mesh>
                <boxGeometry args={[2.0, 2.5, 0.15]} />
                <meshStandardMaterial color="#fbc531" metalness={0.8} roughness={0.2} />
              </mesh>
              <mesh position={[0, 0, 0.08]}>
                <planeGeometry args={[1.7, 2.2]} />
                <meshStandardMaterial color="#333" />
              </mesh>
            </Float>
          </group>
        );
      })}
    </group>
  );
};


// --- SUB-SCENE 7: GUEST WISHES ---
const WishesGardenScene = ({ onSelectWish }) => {
  const { wishes } = useKingdom();
  const butterfliesRef = useRef([]);

  useFrame(({ clock }) => {
    butterfliesRef.current.forEach((b, idx) => {
      if (b) {
        const time = clock.getElapsedTime() * 2.0 + idx * 1.5;
        const wingL = b.children[0];
        const wingR = b.children[1];
        if (wingL && wingR) {
          wingL.rotation.y = Math.sin(time * 10.0) * 0.6;
          wingR.rotation.y = -Math.sin(time * 10.0) * 0.6;
        }
        const t2 = clock.getElapsedTime() * 0.5 + idx * 2.0;
        b.position.x += Math.sin(t2) * 0.005;
        b.position.y += Math.cos(t2 * 1.5) * 0.005;
        b.position.z += Math.sin(t2 * 0.8) * 0.005;
      }
    });
  });

  return (
    <group position={[0, -1, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.2, 0]}>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#1b4d3e" roughness={0.9} />
      </mesh>
      {wishes.map((w, idx) => {
        const x = (Math.random() - 0.5) * 10;
        const y = 1.0 + Math.random() * 3.0;
        const z = (Math.random() - 0.5) * 10;
        const wishColor = w.color || '#00f2fe';

        return (
          <group 
            key={w.id} 
            position={[x, y, z]} 
            ref={el => { if (el) butterfliesRef.current[idx] = el; }}
            onClick={() => onSelectWish(w)}
            className="cursor-pointer"
          >
            <mesh position={[-0.15, 0, 0]}>
              <boxGeometry args={[0.25, 0.35, 0.02]} />
              <meshStandardMaterial color={wishColor} emissive={wishColor} emissiveIntensity={0.4} />
            </mesh>
            <mesh position={[0.15, 0, 0]}>
              <boxGeometry args={[0.25, 0.35, 0.02]} />
              <meshStandardMaterial color={wishColor} emissive={wishColor} emissiveIntensity={0.4} />
            </mesh>
            <mesh>
              <cylinderGeometry args={[0.03, 0.03, 0.3, 8]} />
              <meshStandardMaterial color="#222" />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};


// --- SUB-SCENE 8: BIRTHDAY CARNIVAL ---
const CarnivalScene = () => {
  const wheelRef = useRef(null);

  useFrame(({ clock }) => {
    if (wheelRef.current) {
      wheelRef.current.rotation.z = clock.getElapsedTime() * 0.25;
      wheelRef.current.children.forEach(pod => {
        if (pod.name === 'pod') {
          pod.rotation.z = -clock.getElapsedTime() * 0.25;
        }
      });
    }
  });

  return (
    <group position={[0, -1.5, 0]}>
      <group position={[-3, 2.5, -2]}>
        <mesh position={[0, -1.25, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 2.8, 12]} />
          <meshStandardMaterial color="#8c4ff2" />
        </mesh>
        <group ref={wheelRef}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.5, 0.08, 8, 32]} />
            <meshStandardMaterial color="#ffd700" metalness={0.7} />
          </mesh>
          {Array.from({ length: 6 }).map((_, idx) => {
            const angle = (idx / 6) * Math.PI * 2;
            const x = Math.cos(angle) * 1.5;
            const y = Math.sin(angle) * 1.5;
            return (
              <group key={idx} name="pod" position={[x, y, 0]}>
                <mesh>
                  <sphereGeometry args={[0.3, 16, 16]} />
                  <meshStandardMaterial color="#fa3c92" />
                </mesh>
              </group>
            );
          })}
        </group>
      </group>
    </group>
  );
};


// --- SUB-SCENE 9 & 10: DYNAMIC CUTTABLE CAKE ---
const CakeCenterpieceScene = () => {
  const { isCandleBlown, isCakeCut, childName, isKnifeEquipped, setIsCakeCut } = useKingdom();
  const { playSound, playHappyBirthdayMelody } = useAudio();
  const groupRef = useRef(null);
  const flameRef = useRef(null);

  // States to animate slicing splitting physical mesh
  const [sliceOffset, setSliceOffset] = useState(0);

  useEffect(() => {
    if (isCakeCut) {
      // Split the cake halves apart smoothly!
      gsap.to({ val: 0 }, {
        val: 0.6,
        duration: 1.5,
        ease: 'power2.out',
        onUpdate: function() {
          setSliceOffset(this.targets()[0].val);
        }
      });
    } else {
      setSliceOffset(0);
    }
  }, [isCakeCut]);

  useFrame(({ clock }) => {
    if (groupRef.current && !isCakeCut) {
      // Rotate cake slowly only when NOT cut
      groupRef.current.rotation.y = clock.getElapsedTime() * 0.12;
    }
    if (flameRef.current && !isCandleBlown) {
      flameRef.current.uniforms.uTime.value = clock.getElapsedTime();
    }
  });

  const handleCakeSliceClick = () => {
    if (!isKnifeEquipped || isCakeCut) return;
    
    // CUT THE CAKE SEQUENCE!
    playSound('slice');
    setIsCakeCut(true);

    setTimeout(() => {
      playSound('fireworks');
      playSound('confetti');
      playHappyBirthdayMelody();
    }, 400);
  };

  return (
    <group position={[0, -1.8, 0]} onClick={handleCakeSliceClick}>
      
      {/* 3D Cake Group */}
      <group ref={groupRef}>
        
        {/* LEFT HALF OF THE CAKE */}
        <group position={[-sliceOffset, 0, 0]}>
          {/* Bottom half cylinder */}
          <mesh position={[0, 0.4, 0]}>
            <cylinderGeometry args={[2.0, 2.0, 0.8, 32, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color="#fa3c92" roughness={0.3} side={THREE.DoubleSide} />
          </mesh>
          {/* Middle half cylinder */}
          <mesh position={[0, 1.1, 0]}>
            <cylinderGeometry args={[1.4, 1.4, 0.6, 32, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color="#8c4ff2" roughness={0.3} side={THREE.DoubleSide} />
          </mesh>
          {/* Top half cylinder */}
          <mesh position={[0, 1.7, 0]}>
            <cylinderGeometry args={[0.9, 0.9, 0.5, 32, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color="#ffd700" roughness={0.3} side={THREE.DoubleSide} />
          </mesh>
        </group>

        {/* RIGHT HALF OF THE CAKE */}
        <group position={[sliceOffset, 0, 0]}>
          {/* Bottom half cylinder */}
          <mesh position={[0, 0.4, 0]}>
            <cylinderGeometry args={[2.0, 2.0, 0.8, 32, 1, false, Math.PI, Math.PI]} />
            <meshStandardMaterial color="#fa3c92" roughness={0.3} side={THREE.DoubleSide} />
          </mesh>
          {/* Middle half cylinder */}
          <mesh position={[0, 1.1, 0]}>
            <cylinderGeometry args={[1.4, 1.4, 0.6, 32, 1, false, Math.PI, Math.PI]} />
            <meshStandardMaterial color="#8c4ff2" roughness={0.3} side={THREE.DoubleSide} />
          </mesh>
          {/* Top half cylinder */}
          <mesh position={[0, 1.7, 0]}>
            <cylinderGeometry args={[0.9, 0.9, 0.5, 32, 1, false, Math.PI, Math.PI]} />
            <meshStandardMaterial color="#ffd700" roughness={0.3} side={THREE.DoubleSide} />
          </mesh>
        </group>

        {/* Name Plate "KANNAYA" in icing on top of cake */}
        {!isCakeCut && (
          <mesh position={[0, 2.0, 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.4, 0.45]} />
            <meshStandardMaterial color="#ffffff" roughness={0.1} />
          </mesh>
        )}

        {/* Candle stick & flame on cake */}
        {!isCandleBlown && !isCakeCut && (
          <group position={[0, 1.95, 0]}>
            <mesh position={[0, 0.25, 0]}>
              <cylinderGeometry args={[0.08, 0.08, 0.5, 16]} />
              <meshStandardMaterial color="#00f2fe" />
            </mesh>
            <mesh position={[0, 0.6, 0]}>
              <sphereGeometry args={[0.1, 16, 16]} />
              <shaderMaterial
                ref={flameRef}
                vertexShader={CandleFlameShader.vertexShader}
                fragmentShader={CandleFlameShader.fragmentShader}
                uniforms={{ uTime: { value: 0 } }}
                transparent
              />
            </mesh>
          </group>
        )}

      </group>

      {/* Finale Particle bursts */}
      {(isCandleBlown || isCakeCut) && (
        <group>
          <Sparkles count={150} scale={10} size={3.5} color="#ffd700" />
          <Sparkles count={150} scale={10} size={3.5} color="#fa3c92" />
          <Sparkles count={150} scale={10} size={3.5} color="#00f2fe" />
        </group>
      )}

    </group>
  );
};


// --- MAIN CANVAS CONTAINER ---
export const SceneContainer = ({
  onSelectMemory,
  onSelectMonth,
  onSelectMember,
  onSelectWish,
}) => {
  const { activeSection, quality } = useKingdom();
  const cameraRef = useRef(null);

  useEffect(() => {
    if (cameraRef.current) {
      let targetPosition = [0, 0, 7];

      switch (activeSection) {
        case 0: targetPosition = [0, 0, 5.5]; break;
        case 1: targetPosition = [0, 1, 8.5]; break;
        case 2: targetPosition = [0, 1, 8.0]; break;
        case 3: targetPosition = [0, 2, 9.0]; break;
        case 4: targetPosition = [0, 0.5, 9.5]; break;
        case 5: targetPosition = [0, 0.5, 7.5]; break;
        case 6: targetPosition = [0, 1.5, 8.5]; break;
        case 7: targetPosition = [0, 1.0, 9.0]; break;
        case 8: targetPosition = [0, 0.5, 7.5]; break;
        case 9: targetPosition = [0, 0.5, 6.8]; break;
      }

      gsap.to(cameraRef.current.position, {
        x: targetPosition[0],
        y: targetPosition[1],
        z: targetPosition[2],
        duration: 2.0,
        ease: 'power3.inOut'
      });
    }
  }, [activeSection]);

  const handleIntroComplete = () => {
    window.dispatchEvent(new CustomEvent('change-section', { detail: 1 }));
  };

  return (
    <div className="w-full h-full absolute inset-0 -z-10 bg-[#030114]">
      <Canvas shadows={quality !== 'mobile'}>
        <perspectiveCamera
          ref={cameraRef}
          makeDefault
          fov={60}
          position={[0, 0, 5.5]}
        />
        
        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 10, 5]} intensity={1.2} />

        <Stars radius={100} depth={50} count={quality === 'mobile' ? 200 : 800} factor={4} speed={1} />

        {activeSection === 0 && <CandleIntroScene onIntroComplete={handleIntroComplete} />}
        {activeSection === 1 && <BalloonSkyScene onSelectMemory={onSelectMemory} />}
        {activeSection === 2 && <MemoryGiftBoxesScene onOpenGift={onSelectMemory} />}
        {activeSection === 3 && <CandyLandScene />}
        {activeSection === 4 && <MemoryTimelineScene onSelectMonth={onSelectMonth} />}
        {activeSection === 5 && <FamilyWallScene onSelectMember={onSelectMember} />}
        {activeSection === 6 && <WishesGardenScene onSelectWish={onSelectWish} />}
        {activeSection === 7 && <CarnivalScene />}
        {activeSection === 8 && <CakeCenterpieceScene />}
        {activeSection === 9 && <CakeCenterpieceScene />}

        {activeSection > 0 && (
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            maxPolarAngle={Math.PI / 2 + 0.1}
            minPolarAngle={Math.PI / 4}
            rotateSpeed={0.6}
          />
        )}
      </Canvas>
    </div>
  );
};
