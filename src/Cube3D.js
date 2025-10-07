import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';

const VoxelCube = () => {
  const mountRef = useRef(null);
  const cubeRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  
  const isDragging = useRef(false);
  const previousMousePosition = useRef({ x: 0, y: 0 });
  const [patternKey, setPatternKey] = useState(0);
  const [voxelData, setVoxelData] = useState([]);
  const [selectedColor, setSelectedColor] = useState(null);
  const [availableColors, setAvailableColors] = useState([]);
  const [userGrids, setUserGrids] = useState({
    xy: Array(10).fill(null).map(() => Array(10).fill(null)),
    xz: Array(10).fill(null).map(() => Array(10).fill(null)),
    yz: Array(10).fill(null).map(() => Array(10).fill(null))
  });
  const [gameState, setGameState] = useState('playing'); // 'playing', 'correct', 'incorrect'
  const [round, setRound] = useState(1);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    
    const width = mount.clientWidth;
    const height = mount.clientHeight;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x2a2a2a);
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.set(3, 3, 3);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    rendererRef.current = renderer;
    mount.appendChild(renderer.domElement);

    // Create voxel cube
    const voxelCube = createVoxelCube(patternKey);
    scene.add(voxelCube);
    cubeRef.current = voxelCube;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5);
    directionalLight.position.set(5, 5, 5);
    scene.add(directionalLight);

    // Animation
    const animate = () => {
      requestAnimationFrame(animate);
      renderer.render(scene, camera);
    };
    animate();

    // Resize handler
    const handleResize = () => {
      if (!mount) return;
      const width = mount.clientWidth;
      const height = mount.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      if (mount && renderer.domElement && mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [patternKey]);

  const createVoxelCube = (seed) => {
    const group = new THREE.Group();
    const gridSize = 10;
    const voxelSize = 0.25;
    const totalSize = gridSize * voxelSize;
    const offset = totalSize / 2 - voxelSize / 2;

    // Random number generator with seed
    const random = (seed) => {
      const x = Math.sin(seed++) * 10000;
      return x - Math.floor(x);
    };

    // Available colors
    const colors = [
      { hex: 0xffdd00, name: 'Yellow' },
      { hex: 0xff5533, name: 'Red' },
      { hex: 0x4477ff, name: 'Blue' },
      { hex: 0x44ff44, name: 'Green' },
      { hex: 0xff44ff, name: 'Magenta' },
      { hex: 0x44ffff, name: 'Cyan' }
    ];

    // Generate random pattern type (0-3)
    const patternType = Math.floor(random(seed) * 4);
    
    // Select 3 random colors for this pattern
    const shuffledColors = [...colors].sort(() => random(seed + 100) - 0.5);
    const selectedColors = shuffledColors.slice(0, 3);
    setAvailableColors(selectedColors);
    setSelectedColor(selectedColors[0].hex);

    // Store voxel data for 2D projections
    const voxels = [];

    // Create individual voxels based on random pattern
    for (let x = 0; x < gridSize; x++) {
      for (let y = 0; y < gridSize; y++) {
        for (let z = 0; z < gridSize; z++) {
          let color = null;
          let opacity = 0;

          // Different pattern types - with partial filling
          if (patternType === 0) {
            // Horizontal layers pattern - partial
            if (x <= 3 && y <= 3) {
              color = selectedColors[0].hex;
              opacity = 0.85;
            } else if (y >= 4 && y <= 6) {
              color = selectedColors[1].hex;
              opacity = 0.8;
            } else if (x >= 6 && y >= 7) {
              color = selectedColors[2].hex;
              opacity = 0.8;
            }
          } else if (patternType === 1) {
            // Vertical slices (X-axis) - partial
            if (x <= 3 && z <= 4) {
              color = selectedColors[0].hex;
              opacity = 0.85;
            } else if (x >= 4 && x <= 6 && y >= 3) {
              color = selectedColors[1].hex;
              opacity = 0.8;
            } else if (x >= 7 && z >= 5) {
              color = selectedColors[2].hex;
              opacity = 0.8;
            }
          } else if (patternType === 2) {
            // Depth slices (Z-axis) - partial
            if (z <= 3 && y <= 5) {
              color = selectedColors[0].hex;
              opacity = 0.85;
            } else if (z >= 4 && z <= 6 && x >= 3) {
              color = selectedColors[1].hex;
              opacity = 0.8;
            } else if (z >= 7 && y >= 4) {
              color = selectedColors[2].hex;
              opacity = 0.8;
            }
          } else {
            // Diagonal stairs pattern - partial
            const sum = x + y + z;
            if (sum <= 8 && z <= 5) {
              color = selectedColors[0].hex;
              opacity = 0.85;
            } else if (sum >= 9 && sum <= 17 && y >= 2) {
              color = selectedColors[1].hex;
              opacity = 0.8;
            } else if (sum >= 18 && x >= 4) {
              color = selectedColors[2].hex;
              opacity = 0.8;
            }
          }

          // Create voxel only if it should be colored
          if (color !== null) {
            // Store voxel data
            voxels.push({ x, y, z, color });

            const geometry = new THREE.BoxGeometry(voxelSize * 0.98, voxelSize * 0.98, voxelSize * 0.98);
            const material = new THREE.MeshPhongMaterial({
              color: color,
              transparent: true,
              opacity: opacity,
              side: THREE.DoubleSide
            });
            const voxel = new THREE.Mesh(geometry, material);
            
            voxel.position.set(
              x * voxelSize - offset,
              y * voxelSize - offset,
              z * voxelSize - offset
            );

            // Add subtle edges to each voxel
            const edges = new THREE.EdgesGeometry(geometry);
            const lineMaterial = new THREE.LineBasicMaterial({ 
              color: 0xffffff,
              transparent: true,
              opacity: 0.2
            });
            const wireframe = new THREE.LineSegments(edges, lineMaterial);
            voxel.add(wireframe);

            group.add(voxel);
          }
        }
      }
    }

    // Create outer wireframe cube
    const outerSize = totalSize;
    const outerGeometry = new THREE.BoxGeometry(outerSize, outerSize, outerSize);
    const outerEdges = new THREE.EdgesGeometry(outerGeometry);
    const outerLineMaterial = new THREE.LineBasicMaterial({ 
      color: 0xffffff,
      linewidth: 2
    });
    const outerWireframe = new THREE.LineSegments(outerEdges, outerLineMaterial);
    group.add(outerWireframe);

    // Add grid lines on outer faces
    const gridMaterial = new THREE.LineBasicMaterial({ 
      color: 0xffffff,
      transparent: true,
      opacity: 0.3
    });

    // Create grid for each face
    for (let face = 0; face < 6; face++) {
      for (let i = 1; i < gridSize; i++) {
        const pos = (i * voxelSize) - offset - voxelSize/2;
        
        if (face < 2) {
          const points1 = [
            new THREE.Vector3(face === 0 ? -outerSize/2 : outerSize/2, pos, -outerSize/2),
            new THREE.Vector3(face === 0 ? -outerSize/2 : outerSize/2, pos, outerSize/2)
          ];
          const points2 = [
            new THREE.Vector3(face === 0 ? -outerSize/2 : outerSize/2, -outerSize/2, pos),
            new THREE.Vector3(face === 0 ? -outerSize/2 : outerSize/2, outerSize/2, pos)
          ];
          group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points1), gridMaterial));
          group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points2), gridMaterial));
        } else if (face < 4) {
          const points1 = [
            new THREE.Vector3(pos, face === 2 ? -outerSize/2 : outerSize/2, -outerSize/2),
            new THREE.Vector3(pos, face === 2 ? -outerSize/2 : outerSize/2, outerSize/2)
          ];
          const points2 = [
            new THREE.Vector3(-outerSize/2, face === 2 ? -outerSize/2 : outerSize/2, pos),
            new THREE.Vector3(outerSize/2, face === 2 ? -outerSize/2 : outerSize/2, pos)
          ];
          group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points1), gridMaterial));
          group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points2), gridMaterial));
        } else {
          const points1 = [
            new THREE.Vector3(pos, -outerSize/2, face === 4 ? -outerSize/2 : outerSize/2),
            new THREE.Vector3(pos, outerSize/2, face === 4 ? -outerSize/2 : outerSize/2)
          ];
          const points2 = [
            new THREE.Vector3(-outerSize/2, pos, face === 4 ? -outerSize/2 : outerSize/2),
            new THREE.Vector3(outerSize/2, pos, face === 4 ? -outerSize/2 : outerSize/2)
          ];
          group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points1), gridMaterial));
          group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points2), gridMaterial));
        }
      }
    }

    // Update voxel data for 2D views
    setVoxelData(voxels);

    return group;
  };

  const handleMouseDown = (e) => {
    isDragging.current = true;
    previousMousePosition.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e) => {
    if (!isDragging.current || !cubeRef.current) return;

    const deltaX = e.clientX - previousMousePosition.current.x;
    const deltaY = e.clientY - previousMousePosition.current.y;

    cubeRef.current.rotation.y += deltaX * 0.01;
    cubeRef.current.rotation.x += deltaY * 0.01;

    previousMousePosition.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  const handleTouchStart = (e) => {
    const touch = e.touches[0];
    previousMousePosition.current = { 
      x: touch.clientX, 
      y: touch.clientY,
      startY: touch.clientY,
      time: Date.now()
    };
  };

  const handleTouchMove = (e) => {
    if (!cubeRef.current) return;
    
    const touch = e.touches[0];
    
    // Check if this is a vertical scroll gesture
    if (previousMousePosition.current.startY !== undefined) {
      const deltaY = Math.abs(touch.clientY - previousMousePosition.current.startY);
      const deltaX = Math.abs(touch.clientX - previousMousePosition.current.x);
      
      // If moving more vertically than horizontally, allow scrolling (don't rotate cube)
      if (deltaY > deltaX + 5) {
        isDragging.current = false;
        return;
      }
      
      // If moving more horizontally, enable rotation and prevent scroll
      if (deltaX > deltaY + 5) {
        isDragging.current = true;
        if (e.cancelable) {
          e.preventDefault();
        }
      }
    }
    
    if (!isDragging.current) return;
    
    if (e.cancelable) {
      e.preventDefault();
    }
    
    const deltaX = touch.clientX - previousMousePosition.current.x;
    const deltaY = touch.clientY - previousMousePosition.current.y;

    cubeRef.current.rotation.y += deltaX * 0.01;
    cubeRef.current.rotation.x += deltaY * 0.01;

    previousMousePosition.current = { 
      x: touch.clientX, 
      y: touch.clientY,
      startY: previousMousePosition.current.startY,
      time: previousMousePosition.current.time
    };
  };

  const handleTouchEnd = () => {
    isDragging.current = false;
  };

  const nextRound = () => {
    setRound(prev => prev + 1);
    setPatternKey(prev => prev + 1);
    setUserGrids({
      xy: Array(10).fill(null).map(() => Array(10).fill(null)),
      xz: Array(10).fill(null).map(() => Array(10).fill(null)),
      yz: Array(10).fill(null).map(() => Array(10).fill(null))
    });
    setGameState('playing');
  };

  const handleCellClick = (axis, row, col) => {
    if (gameState !== 'playing') return;
    
    setUserGrids(prev => {
      const newGrids = { ...prev };
      newGrids[axis] = prev[axis].map(r => [...r]);
      
      // If clicking the same color, remove it (toggle)
      if (newGrids[axis][row][col] === selectedColor) {
        newGrids[axis][row][col] = null;
      } else {
        newGrids[axis][row][col] = selectedColor;
      }
      
      return newGrids;
    });
  };

  const checkAnswer = () => {
    const gridSize = 10;
    const correctGrids = {
      xy: Array(gridSize).fill(null).map(() => Array(gridSize).fill(null)),
      xz: Array(gridSize).fill(null).map(() => Array(gridSize).fill(null)),
      yz: Array(gridSize).fill(null).map(() => Array(gridSize).fill(null))
    };

    // Build correct grids from voxel data
    voxelData.forEach(voxel => {
      // XY projection
      const xyRow = gridSize - 1 - voxel.y;
      const xyCol = voxel.x;
      if (!correctGrids.xy[xyRow][xyCol]) {
        correctGrids.xy[xyRow][xyCol] = voxel.color;
      }

      // XZ projection
      const xzRow = gridSize - 1 - voxel.z;
      const xzCol = voxel.x;
      if (!correctGrids.xz[xzRow][xzCol]) {
        correctGrids.xz[xzRow][xzCol] = voxel.color;
      }

      // YZ projection
      const yzRow = gridSize - 1 - voxel.y;
      const yzCol = voxel.z;
      if (!correctGrids.yz[yzRow][yzCol]) {
        correctGrids.yz[yzRow][yzCol] = voxel.color;
      }
    });

    // Compare user grids with correct grids
    let allCorrect = true;
    for (let axis of ['xy', 'xz', 'yz']) {
      for (let i = 0; i < gridSize; i++) {
        for (let j = 0; j < gridSize; j++) {
          if (userGrids[axis][i][j] !== correctGrids[axis][i][j]) {
            allCorrect = false;
            break;
          }
        }
        if (!allCorrect) break;
      }
      if (!allCorrect) break;
    }

    setGameState(allCorrect ? 'correct' : 'incorrect');
  };

  // Render empty grid with same size as interactive grids
  const renderEmptyGrid = () => {
    const gridSize = 10;
    const cellSize = 16; // Reduced size for mobile

    return (
      <div style={{ textAlign: 'center', minWidth: 'fit-content' }}>
        <div style={{ 
          fontSize: '12px', 
          fontWeight: 'bold', 
          color: 'white',
          marginBottom: '4px'
        }}>
          ---
        </div>
        <div 
          style={{ 
            width: gridSize * cellSize,
            height: gridSize * cellSize,
            border: '2px dashed rgba(255, 255, 255, 0.3)', 
            background: '#1a1a1a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'rgba(255, 255, 255, 0.3)',
            fontSize: '10px',
            fontStyle: 'italic',
            boxSizing: 'border-box'
          }}
        >
          
        </div>
      </div>
    );
  };

  // Render interactive 2D grid
  const renderInteractiveGrid = (axis, label) => {
    const gridSize = 10;
    const cellSize = 16; // Reduced size for mobile

    return (
      <div style={{ textAlign: 'center', minWidth: 'fit-content' }}>
        <div style={{ 
          fontSize: '12px', 
          fontWeight: 'bold', 
          color: 'white',
          marginBottom: '4px'
        }}>
          {label}
        </div>
        <svg 
          width={gridSize * cellSize} 
          height={gridSize * cellSize} 
          style={{ 
            border: '2px solid white', 
            background: '#1a1a1a',
            display: 'block',
            cursor: 'pointer',
            boxSizing: 'border-box'
          }}
        >
          {Array(gridSize).fill(null).map((_, i) => 
            Array(gridSize).fill(null).map((_, j) => {
              const cell = userGrids[axis][i] ? userGrids[axis][i][j] : null;
              return (
                <rect
                  key={`${i}-${j}`}
                  x={j * cellSize}
                  y={i * cellSize}
                  width={cellSize}
                  height={cellSize}
                  fill={cell ? `#${cell.toString(16).padStart(6, '0')}` : 'transparent'}
                  stroke="rgba(255, 255, 255, 0.3)"
                  strokeWidth="1"
                  style={{ cursor: 'pointer' }}
                  onClick={() => handleCellClick(axis, i, j)}
                />
              );
            })
          )}
        </svg>
      </div>
    );
  };

  return (
    <div style={{ 
      width: '100%', 
      height: '100vh', 
      position: 'fixed',
      top: 0,
      left: 0,
      overflow: 'hidden',
      display: 'flex', 
      flexDirection: 'column',
      backgroundColor: '#2a2a2a'
    }}>
      {/* Scrollable Content Frame */}
      <div style={{
        width: '100%',
        height: '100%',
        overflowY: 'scroll',
        overflowX: 'hidden',
        WebkitOverflowScrolling: 'touch',
        position: 'relative'
      }}>
      {/* 2D Projections - Top (2x2 Grid Layout) */}
      <div style={{
        backgroundColor: '#2a2a2a',
        padding: '10px 5px',
        display: 'grid',
        gridTemplateColumns: 'repeat(2, min-content)',
        gridTemplateRows: 'repeat(2, min-content)',
        gap: '5px',
        borderBottom: '2px solid #444',
        justifyContent: 'center',
        alignItems: 'start',
        width: '100%',
        boxSizing: 'border-box'
      }}>
        {/* First row */}
        {renderInteractiveGrid('xz', 'X & Z Axis')} 
        {/* top */}
        {renderEmptyGrid()}
        
        {/* Second row */}
        {renderInteractiveGrid('xy', 'X & Y Axis')}
        {/* front */}
        {renderInteractiveGrid('yz', 'Y & Z Axis')}
        {/* side */}
      </div>

      {/* Color Palette */}
      <div style={{
        backgroundColor: '#333',
        padding: '8px',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '10px',
        borderBottom: '2px solid #444',
        width: '100%',
        boxSizing: 'border-box'
      }}>
        <span style={{ color: 'white', fontSize: '12px', fontWeight: 'bold' }}>Colors:</span>
        {availableColors.map(color => (
          <div
            key={color.hex}
            onClick={() => setSelectedColor(color.hex)}
            style={{
              width: '35px',
              height: '35px',
              backgroundColor: `#${color.hex.toString(16).padStart(6, '0')}`,
              border: selectedColor === color.hex ? '3px solid white' : '2px solid #666',
              borderRadius: '5px',
              cursor: 'pointer',
              boxShadow: selectedColor === color.hex ? '0 0 10px rgba(255,255,255,0.5)' : 'none',
              flexShrink: 0
            }}
            title={color.name}
          />
        ))}
      </div>

      {/* 3D Cube - Bottom */}
      <div style={{ minHeight: '600px', height: '80vh', position: 'relative', width: '100%' }}>
        <div
          ref={mountRef}
          style={{
            width: '100%',
            height: '100%',
            cursor: isDragging.current ? 'grabbing' : 'grab'
          }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        />
        
        {/* Round Counter */}
        <div style={{
          position: 'absolute',
          top: '10px',
          left: '10px',
          color: 'white',
          fontSize: 'clamp(14px, 4vw, 18px)',
          fontWeight: 'bold',
          backgroundColor: 'rgba(0,0,0,0.6)',
          padding: '8px 15px',
          borderRadius: '8px',
          textShadow: '2px 2px 4px rgba(0,0,0,0.8)'
        }}>
          Round {round}
        </div>

        <div style={{
          position: 'absolute',
          top: '10px',
          left: '50%',
          transform: 'translateX(-50%)',
          color: 'white',
          fontFamily: 'Arial, sans-serif',
          fontSize: 'clamp(18px, 5vw, 24px)',
          fontWeight: 'bold',
          textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
          pointerEvents: 'none',
          textAlign: 'center',
          padding: '0 10px'
        }}>
          {/* 3D Voxel Cube */}
          <div style={{ fontSize: 'clamp(11px, 3vw, 14px)', fontWeight: 'normal', marginTop: '5px' }}>
            {/* Fill the 2D grids to match! */}
          </div>
        </div>

        {/* Game State Message */}
        {gameState !== 'playing' && (
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            backgroundColor: gameState === 'correct' ? 'rgba(34, 197, 94, 0.95)' : 'rgba(239, 68, 68, 0.95)',
            color: 'white',
            padding: '30px 40px',
            borderRadius: '15px',
            fontSize: 'clamp(20px, 5vw, 28px)',
            fontWeight: 'bold',
            textAlign: 'center',
            boxShadow: '0 8px 16px rgba(0,0,0,0.3)',
            zIndex: 1000
          }}>
            {gameState === 'correct' ? '🎉 Correct!' : '❌ Try Again'}
            <div style={{ fontSize: 'clamp(14px, 3.5vw, 18px)', marginTop: '15px' }}>
              {gameState === 'correct' ? 'Moving to next round...' : 'Keep trying!'}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div style={{
          position: 'absolute',
          bottom: '15px',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: '10px',
          flexWrap: 'wrap',
          justifyContent: 'center'
        }}>
          <button
            onClick={checkAnswer}
            disabled={gameState !== 'playing'}
            style={{
              padding: 'clamp(10px, 3vw, 12px) clamp(18px, 5vw, 24px)',
              fontSize: 'clamp(14px, 4vw, 16px)',
              fontWeight: 'bold',
              backgroundColor: gameState === 'playing' ? '#22c55e' : '#666',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: gameState === 'playing' ? 'pointer' : 'not-allowed',
              boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
              pointerEvents: 'auto',
              whiteSpace: 'nowrap'
            }}
            onMouseEnter={(e) => {
              if (gameState === 'playing') e.target.style.backgroundColor = '#16a34a';
            }}
            onMouseLeave={(e) => {
              if (gameState === 'playing') e.target.style.backgroundColor = '#22c55e';
            }}
          >
            Check Answer
          </button>
          
          {gameState === 'correct' && (
            <button
              onClick={nextRound}
              style={{
                padding: 'clamp(10px, 3vw, 12px) clamp(18px, 5vw, 24px)',
                fontSize: 'clamp(14px, 4vw, 16px)',
                fontWeight: 'bold',
                backgroundColor: '#4477ff',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
                pointerEvents: 'auto',
                whiteSpace: 'nowrap'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#5588ff'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#4477ff'}
            >
              Next Round
            </button>
          )}
        </div>
      </div>
      
      {/* Close Scrollable Frame */}
      </div>
    </div>
  );
};

export default VoxelCube;