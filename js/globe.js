import * as THREE from 'three';
import { animateVisible } from './animation.js';

const GLOBE_CONFIG = {
  // Geometry
  radius: 2.8,
  detail: 2,                 // Icosahedron detail level (sharper geometric look)

  // Data Dots Material
  dotColor: 0x00B5E2,        // Brand Cyan
  dotSize: 0.15,             // Small distinct dots
  dotOpacity: 0.8,

  // Ghost Grid Material
  wireframeColor: 0x00B5E2,
  wireframeOpacity: 0.05,    // Very faint lines connecting the dots

  // Animation
  autoRotateSpeed: 0.002,    // Slow cinematic rotation

  // Interaction
  dampingFactor: 0.95,       // Momentum decay
  dragSensitivity: 0.005,    // Mouse drag sensitivity
  hoverInfluence: 0.0008,    // Subtle hover influence
};

class DottedGlobe {
  constructor(containerId) {
    this.container = document.getElementById(containerId);

    if (!this.container) {
      console.warn('globe.js: Container not found:', containerId);
      return;
    }

    // State
    this.isDragging = false;
    this.previousMousePosition = { x: 0, y: 0 };
    this.rotationVelocity = { x: 0, y: 0 };
    this.targetRotation = { x: 0, y: 0 };

    this.init();
    this.createGlobe();
    this.setupEventListeners();
    animateVisible(this.container, this.renderer, dt => this.draw(dt),
      () => this.isDragging || this.hover ? 60 : 30);
  }

  init() {
    // Scene
    this.scene = new THREE.Scene();

    // Camera - Perspective for depth
    const aspect = this.container.clientWidth / this.container.clientHeight;
    this.camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 1000);
    this.camera.position.z = 8;

    // Renderer with transparency
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true
    });
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderer.setClearColor(0x000000, 0); // Transparent background

    this.container.appendChild(this.renderer.domElement);
  }

  /**
   * Create the geometric globe with data dots and ghost grid
   */
  createGlobe() {
    // 1. Create the Geometry (The Shape) - Icosahedron for sharp geometric look
    const geometry = new THREE.IcosahedronGeometry(
      GLOBE_CONFIG.radius,
      GLOBE_CONFIG.detail
    );

    // 2. The "Data Dots" Material (The Atoms)
    const dotsMaterial = new THREE.PointsMaterial({
      color: GLOBE_CONFIG.dotColor,
      size: GLOBE_CONFIG.dotSize,
      transparent: true,
      opacity: GLOBE_CONFIG.dotOpacity,
      sizeAttenuation: true // Dots get smaller when further away
    });

    // 3. The "Ghost Grid" Material (The Network)
    const wireframeMaterial = new THREE.MeshBasicMaterial({
      color: GLOBE_CONFIG.wireframeColor,
      wireframe: true,
      transparent: true,
      opacity: GLOBE_CONFIG.wireframeOpacity // Very faint lines connecting the dots
    });

    // 4. Create the Objects
    const dots = new THREE.Points(geometry, dotsMaterial);
    const wireframe = new THREE.Mesh(geometry, wireframeMaterial);

    // 5. Add to a Group (So they spin together)
    this.globeGroup = new THREE.Group();
    this.globeGroup.add(dots);
    this.globeGroup.add(wireframe);

    // Slight initial tilt for visual interest
    this.globeGroup.rotation.x = 0.3;
    this.globeGroup.rotation.z = 0.1;

    this.scene.add(this.globeGroup);
  }

  setupEventListeners() {
    const el = this.container;
    el.addEventListener('pointerdown', event => {
      if (!event.isPrimary) return;
      this.isDragging = true;
      this.previousMousePosition = { x: event.clientX, y: event.clientY };
      el.style.cursor = 'grabbing';
    });
    el.addEventListener('pointermove', event => {
      if (!event.isPrimary) return;
      if (this.isDragging) {
        const { x, y } = this.previousMousePosition;
        this.rotationVelocity.y = (event.clientX - x) * GLOBE_CONFIG.dragSensitivity;
        this.rotationVelocity.x = (event.clientY - y) * GLOBE_CONFIG.dragSensitivity;
        this.previousMousePosition = { x: event.clientX, y: event.clientY };
      } else if (event.pointerType === 'mouse') {
        // The canvas fills the container, so local offsets need no layout read.
        this.hover = { x: event.offsetX, y: event.offsetY };
      }
    });
    const release = () => {
      this.isDragging = false;
      this.hover = null;
      el.style.cursor = 'grab';
    };
    for (const type of ['pointerup', 'pointerleave', 'pointercancel']) {
      el.addEventListener(type, release);
    }
    new ResizeObserver(() => {
      this.width = el.clientWidth;
      this.height = el.clientHeight;
      if (!this.width || !this.height) return;
      this.camera.aspect = this.width / this.height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(this.width, this.height);
    }).observe(el);
  }

  draw(dt) {
    const steps = dt * 60;
    const { dampingFactor, hoverInfluence, autoRotateSpeed } = GLOBE_CONFIG;
    const decay = dampingFactor ** steps;
    const travel = (1 - decay) / (1 - dampingFactor);
    if (this.hover && this.width && this.height) {
      this.targetRotation.y = (this.hover.x / this.width - 0.5) * hoverInfluence;
      this.targetRotation.x = (this.hover.y / this.height - 0.5) * hoverInfluence;
      this.hover = null;
    }
    this.globeGroup.rotation.y += autoRotateSpeed * steps;
    for (const axis of ['x', 'y']) {
      this.globeGroup.rotation[axis] +=
        (this.rotationVelocity[axis] + this.targetRotation[axis]) * travel;
      this.rotationVelocity[axis] *= decay;
      this.targetRotation[axis] *= decay;
    }
    this.renderer.render(this.scene, this.camera);
  }
}

export function initGlobe() {
  new DottedGlobe('globe-container');
}
