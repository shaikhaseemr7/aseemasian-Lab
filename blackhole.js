// Black Hole Visualization using Einstein's General Relativity
// Implements Schwarzschild metric and geodesic equations

const canvas = document.getElementById('blackholeCanvas');
const ctx = canvas.getContext('2d');

// Physical constants
const G = 6.67430e-11; // Gravitational constant (m³/kg·s²)
const c = 299792458; // Speed of light (m/s)
const SOLAR_MASS = 1.989e30; // kg
const KM_TO_M = 1000;

// Simulation parameters
let blackHoleMass = 10; // Solar masses
let rotationX = 45;
let rotationY = 0;
let diskBrightness = 0.8;
let rayTracingQuality = 2;

// Canvas setup
function resizeCanvas() {
  const container = canvas.parentElement;
  canvas.width = Math.min(800, container.clientWidth);
  canvas.height = canvas.width;
}

// Calculate Schwarzschild radius: Rs = 2GM/c²
function schwarzschildRadius(mass) {
  return (2 * G * mass * SOLAR_MASS) / (c * c);
}

// Vector operations
class Vec3 {
  constructor(x = 0, y = 0, z = 0) {
    this.x = x;
    this.y = y;
    this.z = z;
  }

  add(v) {
    return new Vec3(this.x + v.x, this.y + v.y, this.z + v.z);
  }

  sub(v) {
    return new Vec3(this.x - v.x, this.y - v.y, this.z - v.z);
  }

  mul(s) {
    return new Vec3(this.x * s, this.y * s, this.z * s);
  }

  dot(v) {
    return this.x * v.x + this.y * v.y + this.z * v.z;
  }

  length() {
    return Math.sqrt(this.dot(this));
  }

  normalize() {
    const len = this.length();
    return len > 0 ? this.mul(1 / len) : new Vec3();
  }

  cross(v) {
    return new Vec3(
      this.y * v.z - this.z * v.y,
      this.z * v.x - this.x * v.z,
      this.x * v.y - this.y * v.x
    );
  }
}

// Rotation matrices
function rotateX(v, angle) {
  const rad = angle * Math.PI / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return new Vec3(
    v.x,
    v.y * cos - v.z * sin,
    v.y * sin + v.z * cos
  );
}

function rotateY(v, angle) {
  const rad = angle * Math.PI / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return new Vec3(
    v.x * cos + v.z * sin,
    v.y,
    -v.x * sin + v.z * cos
  );
}

// Ray tracing through curved spacetime
function traceRay(origin, direction, Rs) {
  const maxSteps = 200 * rayTracingQuality;
  const stepSize = Rs * 0.05 / rayTracingQuality;
  
  let pos = origin;
  let dir = direction.normalize();
  
  for (let i = 0; i < maxSteps; i++) {
    const r = pos.length();
    
    // Check if ray hit event horizon
    if (r < Rs * 1.01) {
      return { hit: 'horizon', distance: r, position: pos };
    }
    
    // Check if ray hit accretion disk
    if (r > Rs * 3 && r < Rs * 10 && Math.abs(pos.y) < Rs * 0.3) {
      return { hit: 'disk', distance: r, position: pos };
    }
    
    // Check if ray escaped
    if (r > Rs * 50) {
      return { hit: 'background', direction: dir };
    }
    
    // Calculate gravitational deflection using geodesic equation
    // Simplified: acceleration = -GM/r² * (1 + 3Rs/(2r)) for photons
    const gravity = Rs / (2 * r * r);
    const deflection = pos.normalize().mul(-gravity);
    
    // Update direction (photon bending)
    dir = dir.add(deflection.mul(stepSize)).normalize();
    
    // Move ray forward
    pos = pos.add(dir.mul(stepSize));
  }
  
  return { hit: 'background', direction: dir };
}

// Accretion disk color with Doppler shift and gravitational redshift
function getDiskColor(pos, Rs) {
  const r = Math.sqrt(pos.x * pos.x + pos.z * pos.z);
  const angle = Math.atan2(pos.z, pos.x);
  
  // Temperature decreases with distance (T ∝ r^(-3/4))
  const temp = Math.pow(Rs * 3 / r, 0.75);
  
  // Doppler shift from orbital motion (v ∝ r^(-1/2))
  const velocity = Math.sqrt(Rs / r) * 0.5;
  const dopplerShift = Math.cos(angle) * velocity;
  
  // Gravitational redshift: z = 1/sqrt(1 - Rs/r) - 1
  const gravRedshift = 1 / Math.sqrt(1 - Rs / r) - 1;
  
  // Combined wavelength shift
  const shift = dopplerShift - gravRedshift * 0.3;
  
  // Map to color (blue-shifted = bluer, red-shifted = redder)
  let r_color = Math.min(255, Math.max(0, 255 * (temp + shift * 0.5)));
  let g_color = Math.min(255, Math.max(0, 200 * temp));
  let b_color = Math.min(255, Math.max(0, 255 * (temp - shift * 0.5)));
  
  // Add brightness variation
  const brightness = diskBrightness * (0.7 + 0.3 * Math.random());
  r_color *= brightness;
  g_color *= brightness;
  b_color *= brightness;
  
  return `rgb(${Math.floor(r_color)}, ${Math.floor(g_color)}, ${Math.floor(b_color)})`;
}

// Background starfield
function getBackgroundColor(dir) {
  // Simple procedural stars
  const hash = Math.sin(dir.x * 12.9898 + dir.y * 78.233 + dir.z * 45.164) * 43758.5453;
  const frac = hash - Math.floor(hash);
  
  if (frac > 0.998) {
    const brightness = Math.floor((frac - 0.998) / 0.002 * 255);
    return `rgb(${brightness}, ${brightness}, ${brightness})`;
  }
  
  // Deep space background
  return 'rgb(5, 5, 15)';
}

// Main rendering function
function render() {
  const width = canvas.width;
  const height = canvas.height;
  const Rs = schwarzschildRadius(blackHoleMass);
  
  // Clear canvas
  ctx.fillStyle = 'rgb(0, 0, 0)';
  ctx.fillRect(0, 0, width, height);
  
  // Camera setup
  const cameraDistance = Rs * 20;
  const fov = 60 * Math.PI / 180;
  const aspectRatio = width / height;
  
  // Render pixel by pixel (or with step for performance)
  const pixelStep = Math.ceil(4 / rayTracingQuality);
  
  for (let y = 0; y < height; y += pixelStep) {
    for (let x = 0; x < width; x += pixelStep) {
      // Convert screen coordinates to camera ray
      const u = (2 * x / width - 1) * aspectRatio * Math.tan(fov / 2);
      const v = (1 - 2 * y / height) * Math.tan(fov / 2);
      
      // Ray origin and direction
      let rayDir = new Vec3(u, v, -1).normalize();
      
      // Apply rotation
      rayDir = rotateX(rayDir, rotationX);
      rayDir = rotateY(rayDir, rotationY);
      
      const rayOrigin = new Vec3(0, 0, cameraDistance);
      const rotatedOrigin = rotateY(rotateX(rayOrigin, rotationX), rotationY);
      
      // Trace ray through curved spacetime
      const result = traceRay(rotatedOrigin, rayDir, Rs);
      
      // Determine pixel color
      let color;
      if (result.hit === 'horizon') {
        color = 'rgb(0, 0, 0)';
      } else if (result.hit === 'disk') {
        color = getDiskColor(result.position, Rs);
      } else {
        color = getBackgroundColor(result.direction);
      }
      
      // Draw pixel
      ctx.fillStyle = color;
      ctx.fillRect(x, y, pixelStep, pixelStep);
    }
  }
  
  // Draw photon sphere outline (for reference)
  drawPhotonSphere(Rs);
  
  // Update info panel
  updateInfoPanel(Rs);
}

// Draw photon sphere reference circle
function drawPhotonSphere(Rs) {
  const photonSphereRadius = Rs * 1.5;
  const cameraDistance = Rs * 20;
  
  // Project to screen
  const screenRadius = (photonSphereRadius / cameraDistance) * canvas.width * 0.5;
  
  ctx.strokeStyle = 'rgba(100, 100, 255, 0.3)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(canvas.width / 2, canvas.height / 2, screenRadius, 0, 2 * Math.PI);
  ctx.stroke();
}

// Update physics information panel
function updateInfoPanel(Rs) {
  const Rs_km = Rs / KM_TO_M;
  document.getElementById('schwarzschildRadius').textContent = Rs_km.toFixed(2);
  document.getElementById('eventHorizon').textContent = Rs_km.toFixed(2);
  document.getElementById('photonSphere').textContent = (Rs_km * 1.5).toFixed(2);
  document.getElementById('isco').textContent = (Rs_km * 3).toFixed(2);
}

// Event listeners
document.getElementById('massSlider').addEventListener('input', (e) => {
  blackHoleMass = parseFloat(e.target.value);
  document.getElementById('massValue').textContent = blackHoleMass;
  render();
});

document.getElementById('rotationX').addEventListener('input', (e) => {
  rotationX = parseFloat(e.target.value);
  document.getElementById('rotationXValue').textContent = rotationX + '°';
  render();
});

document.getElementById('rotationY').addEventListener('input', (e) => {
  rotationY = parseFloat(e.target.value);
  document.getElementById('rotationYValue').textContent = rotationY + '°';
  render();
});

document.getElementById('diskBrightness').addEventListener('input', (e) => {
  diskBrightness = parseFloat(e.target.value) / 100;
  document.getElementById('diskBrightnessValue').textContent = e.target.value + '%';
  render();
});

document.getElementById('resolution').addEventListener('change', (e) => {
  rayTracingQuality = parseInt(e.target.value);
  render();
});

document.getElementById('resetBtn').addEventListener('click', () => {
  blackHoleMass = 10;
  rotationX = 45;
  rotationY = 0;
  diskBrightness = 0.8;
  rayTracingQuality = 2;
  
  document.getElementById('massSlider').value = 10;
  document.getElementById('massValue').textContent = 10;
  document.getElementById('rotationX').value = 45;
  document.getElementById('rotationXValue').textContent = '45°';
  document.getElementById('rotationY').value = 0;
  document.getElementById('rotationYValue').textContent = '0°';
  document.getElementById('diskBrightness').value = 80;
  document.getElementById('diskBrightnessValue').textContent = '80%';
  document.getElementById('resolution').value = 2;
  
  render();
});

// Initialize
window.addEventListener('resize', () => {
  resizeCanvas();
  render();
});

resizeCanvas();
render();
