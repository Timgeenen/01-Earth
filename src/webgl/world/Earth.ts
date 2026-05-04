import type { Experience } from "@webgl";
import { max, min, mix, normalWorld, smoothstep, texture, uniform } from 'three/tsl';
import * as THREE from 'three/webgpu';

export default class Earth {
    /* ======================
    * Properties
    ====================== */
    private experience: Experience;
    private geometry: THREE.SphereGeometry;
    private material: THREE.MeshStandardNodeMaterial;
    public mesh: THREE.Mesh;



    /* ======================
    * Setup
    ====================== */
    constructor(experience: Experience) {
        this.experience = experience;
        this.geometry = new THREE.SphereGeometry(2, 32, 32);
        this.material = new THREE.MeshStandardNodeMaterial();

        /* ======================
        * Uniforms
        ====================== */
        const uMetalness = uniform(0.7);
        const uBaseMetalness = uniform(0.3)
        const uRoughness = uniform(0.05);
        const uBaseRoughness = uniform(0.326);
        const uDayTransition = uniform(-0.3);
        const uNightTransition = uniform(1);
        const uCloudThicknessLow = uniform(0.15);
        const uCloudThicknessHigh = uniform(1);
        const uNightCloudOffsetLow = uniform(-0.4);
        const uNightCloudOffsetHigh = uniform(0.5);
        const uEmissiveLow = uniform(-0.78);
        const uEmissiveHigh = uniform(1.09);
        const uFresnelFadeLow = uniform(-1);
        const uFresnelFadeHigh = uniform(-0.2);
        const uFresnelLow = uniform(-0.9);
        const uFresnelHigh = uniform(1);
        const uFresnelThickness = uniform(4);
        const uColorDay = uniform(new THREE.Color(0xff6d00));
        const uColorNight = uniform(new THREE.Color(0x4488ff));



        /* ======================
        * Debug
        ====================== */
        if (this.experience.debug.active) {
            const debugObject = { colorDay: '#ff6d00', colorNight: '#4488ff' }
            const debugFolder = this.experience.debug.instance!.addFolder({ title: '🌎 Earth', expanded: false })
            
            debugFolder.addBinding(uMetalness, "value", { min: 0, max: 1, step: 0.001, label: "Metalness" })
            debugFolder.addBinding(uRoughness, "value", { min: 0, max: 1, step: 0.001, label: "Roughness" })
            debugFolder.addBinding(uBaseMetalness, "value", { min: 0, max: 1, step: 0.001, label: "Base Metalness" })
            debugFolder.addBinding(uBaseRoughness, "value", { min: 0, max: 1, step: 0.001, label: "Base Roughness" })
            debugFolder.addBinding(uDayTransition, "value", { min: -1, max: 1, step: 0.01, label: "Day Transition" })
            debugFolder.addBinding(uNightTransition, "value", { min: -1, max: 1, step: 0.01, label: "Night Transition" })
            debugFolder.addBinding(uCloudThicknessLow, "value", { min: 0, max: 1, step: 0.01, label: "Cloud Thickness Low" })
            debugFolder.addBinding(uCloudThicknessHigh, "value", { min: 0, max: 1, step: 0.01, label: "Cloud Thickness High" })
            debugFolder.addBinding(uNightCloudOffsetLow, "value", { min: -1, max: 1, step: 0.01, label: "Night Cloud Offset Low" })
            debugFolder.addBinding(uNightCloudOffsetHigh, "value", { min: -1, max: 1, step: 0.01, label: "Night Cloud Offset High" })
            debugFolder.addBinding(uEmissiveLow, "value", { min: -2, max: 2, step: 0.01, label: "Emissive Low" })
            debugFolder.addBinding(uEmissiveHigh, "value", { min: -2, max: 2, step: 0.01, label: "Emissive High" })
            debugFolder.addBinding(uFresnelFadeLow, "value", { min: -2, max: 1, step: 0.01, label: "Fresnel Fade Low" })
            debugFolder.addBinding(uFresnelFadeHigh, "value", { min: -2, max: 1, step: 0.01, label: "Fresnel Fade High" })
            debugFolder.addBinding(uFresnelLow, "value", { min: -1, max: 0, step: 0.01, label: "Fresnel Low" })
            debugFolder.addBinding(uFresnelHigh, "value", { min: -1, max: 1, step: 0.01, label: "Fresnel High" })
            debugFolder.addBinding(uFresnelThickness, "value", { min: 0, max: 10, step: 1, label: "Fresnel Thickness" })
            debugFolder.addBinding(debugObject, 'colorDay', { label: 'Fresnel Day Color' })
                .on('change', (e) => uColorDay.value = new THREE.Color(e.value))
            debugFolder.addBinding(debugObject, 'colorNight', { label: 'Fresnel Night Color' })
                .on('change', (e) => uColorNight.value = new THREE.Color(e.value))
        }





        /* ======================
        * TSL Shader
        ====================== */
        const dotProduct = normalWorld.dot(this.experience.lights.uLightDir);
        const t = smoothstep(uDayTransition, uNightTransition, dotProduct);

        const day = texture(this.experience.resourceLoader.resources.get('earth_day'));
        const night = texture(this.experience.resourceLoader.resources.get('earth_night'));
        const clouds = texture(this.experience.resourceLoader.resources.get('clouds')).mul(smoothstep(uNightCloudOffsetLow, uNightCloudOffsetHigh, t));
        
        
        const newColor = mix(day, night, t.oneMinus()).add(smoothstep(uCloudThicknessLow, uCloudThicknessHigh, clouds.g));
        
        const metalness = min(uMetalness.mul(clouds.r).mul(clouds.g.oneMinus()).add(uBaseMetalness), 0.8);
        const roughness = min(uRoughness.mul(smoothstep(0.2, 1, clouds.r.oneMinus())).add(smoothstep(0.2, 1, clouds.g)).add(uBaseRoughness), 1);
        this.material.roughnessNode = roughness
        this.material.metalnessNode = metalness;
        this.material.colorNode = newColor;
        const fresnelFade = smoothstep(uFresnelFadeLow, uFresnelFadeHigh, dotProduct);
        const emissive = newColor.mul(smoothstep(uEmissiveLow, uEmissiveHigh, t.oneMinus()));
        const fresnel = this.experience.shaders.getFresnel(uFresnelLow, uFresnelHigh);
        const fresnelColor = fresnel.mul(mix(uColorDay, uColorNight, t));
        const fresnelFinal = max(0, fresnelColor.mul(fresnel.oneMinus().pow(uFresnelThickness))).mul(fresnelFade);
        this.material.emissiveNode = min(1, emissive.add(fresnelFinal));
        // this.material.colorNode = vec4(vec3(clouds.g), 1)

        // this.material.colorNode = vec4(vec3(fresnelFinal), 1)

        this.mesh = new THREE.Mesh(this.geometry, this.material);
        this.experience.scene.add(this.mesh);

        this.experience.ticker.events.on('tick', () => this.update())
    }



    /* ======================
    * Methods
    ====================== */
    update() {
        this.mesh.rotation.y = this.experience.ticker.elapsed / 10000;
    }
}
