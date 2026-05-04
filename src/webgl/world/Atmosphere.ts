import type { Experience } from '@webgl';
import { mix, normalWorld, smoothstep, uniform } from 'three/tsl';
import * as THREE from 'three/webgpu';

export default class Atmosphere {
    /* ======================
    * Properties
    ====================== */
    private experience: Experience;
    private geometry: THREE.SphereGeometry;
    private material: THREE.MeshBasicNodeMaterial;
    public mesh: THREE.Mesh;



    /* ======================
    * Setup
    ====================== */
    constructor(experience: Experience) {
        this.experience = experience;
        this.geometry = new THREE.SphereGeometry(2, 32, 32);
        this.material = new THREE.MeshBasicNodeMaterial({
            transparent: true,
            side: THREE.BackSide,
            depthWrite: false,
        });



        /* ======================
        * Uniforms
        ====================== */
        const uLightDir = uniform(this.experience.lights.directional.position.normalize());
        const uOffsetDay = uniform(0.4);
        const uOffsetNight = uniform(-0.3);
        const uFresnelLow = uniform(-0.02);
        const uFresnelHigh = uniform(1.71);
        const uFresnelSoftnessLow = uniform(-0.2);
        const uFresnelSoftnessHigh = uniform(1.0);
        const uColorDay = uniform(new THREE.Color(0xff6d00));
        const uColorNight = uniform(new THREE.Color(0x4488ff));



        /* ======================
        * Debug
        ====================== */
        if(this.experience.debug.active) {
            const debugFolder = this.experience.debug.instance!.addFolder({ title: '🪐 Atmosphere', expanded: false})
            const debugObject = { uColorDay: '#ff6d00', uColorNight: '#4488ff' }
            debugFolder.addBinding(uOffsetDay, 'value', { min: -1, max: 1, step: 0.01, label: 'Day Offset' })
            debugFolder.addBinding(uOffsetNight, 'value', { min: -1, max: 1, step: 0.01, label: 'Night Offset' })
            debugFolder.addBinding(uFresnelLow, 'value', { min: -1, max: 2, step: 0.01, label: 'Fresnel Low' })
            debugFolder.addBinding(uFresnelHigh, 'value', { min: -1, max: 2, step: 0.01, label: 'Fresnel High' })
            debugFolder.addBinding(uFresnelSoftnessLow, 'value', { min: -1, max: 1, step: 0.01, label: 'Fresnel Softness Low' })
            debugFolder.addBinding(uFresnelSoftnessHigh, 'value', { min: -1, max: 1, step: 0.01, label: 'Fresnel Softness High' })
            debugFolder.addBinding(debugObject, 'uColorDay', { label: 'Day Color' })
                .on('change', (e) => uColorDay.value = new THREE.Color(e.value))
            debugFolder.addBinding(debugObject, 'uColorNight', { label: 'Night Color' })
                .on('change', (e) => uColorNight.value = new THREE.Color(e.value))
        }



        /* ======================
        * TSL Shader
        ====================== */

        const dotProduct = normalWorld.dot(uLightDir);
        const t = smoothstep(uOffsetDay, uOffsetNight, dotProduct);
        const fresnel = this.experience.shaders.getFresnel(uFresnelLow, uFresnelHigh).pow2();

        
        this.material.colorNode = mix(uColorDay, uColorNight, t);
        this.material.opacityNode = fresnel.mul(smoothstep(uFresnelSoftnessLow, uFresnelSoftnessHigh, dotProduct.oneMinus()));
        

        this.mesh = new THREE.Mesh(this.geometry, this.material);
        this.mesh.scale.setScalar(1.1);
        this.experience.scene.add(this.mesh);
    }



    /* ======================
    * Methods
    ====================== */
}
