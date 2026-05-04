import * as THREE from 'three/webgpu';
import type { Experience } from "@webgl";
import { uniform } from 'three/tsl';
import type { FolderApi } from 'tweakpane';

const debugObject = {
    ambientColor: "#ffffff",
    ambientIntensity: 0.1,
    directionalColor: "#ffe0c6",
    directionalIntensity: 1.1,
    helpers: false,
};

export default class Lights {
    /* ======================
    * Properties
    ====================== */
    public ambient!: THREE.AmbientLight;
    private debugFolder?: FolderApi;
    private debugObject = debugObject;
    public directional!: THREE.DirectionalLight;
    public directionalDirection!: THREE.Vector3;
    public uLightDir!: THREE.UniformNode<"vec3", THREE.Vector3>;
    private experience: Experience;
    private spherical!: THREE.Spherical



    /* ======================
    * Setup
    ====================== */
    constructor(experience: Experience) {
        this.experience = experience;
        this.setLights();
        
        if (this.experience.debug.active) this.debug();
    }



    /* ======================
    * Methods
    ====================== */
    private setLights() {
        // Ambient light
        this.ambient = new THREE.AmbientLight(this.debugObject.ambientColor, this.debugObject.ambientIntensity);
        this.experience.scene.add(this.ambient);

        // Directional light
        this.spherical = new THREE.Spherical(2, Math.PI * 0.5, -0.48);
        this.directionalDirection = new THREE.Vector3().setFromSpherical(this.spherical);
        this.directional = new THREE.DirectionalLight(this.debugObject.directionalColor, this.debugObject.directionalIntensity);
        this.directional.position.copy(this.directionalDirection);
        this.uLightDir = uniform(this.directionalDirection.clone().normalize());
        this.experience.scene.add(this.directional);
    }

    private debug() {
        this.debugFolder = this.experience.debug.instance!.addFolder({ title: "💡 Lights", expanded: false });
        
        const directionalLightHelper = new THREE.DirectionalLightHelper(this.directional);
        directionalLightHelper.visible = debugObject.helpers;
        this.experience.scene.add(directionalLightHelper);

        this.debugFolder?.addBinding(this.debugObject, "helpers")
            .on("change", (e) => directionalLightHelper.visible = e.value);
        this.debugFolder?.addBinding(this.debugObject, "ambientColor")
            .on('change', (e) => this.ambient.color = new THREE.Color(e.value));
        this.debugFolder?.addBinding(this.debugObject, "ambientIntensity", { min: 0, max: 10, step: 0.001 })
            .on('change', (e) => this.ambient.intensity = e.value);
        this.debugFolder?.addBinding(this.debugObject, "directionalColor")
            .on('change', (e) => this.directional.color = new THREE.Color(e.value));
        this.debugFolder?.addBinding(this.debugObject, "directionalIntensity", { min: 0, max: 10, step: 0.001 })
            .on('change', (e) => this.directional.intensity = e.value);
        this.debugFolder?.addBinding(this.spherical, 'phi', { min: 0, max: Math.PI * 2, step:0.01 }).on("change", () => this.updateDirectionalLight())
        this.debugFolder?.addBinding(this.spherical, 'theta', { min: -Math.PI, max: Math.PI, step:0.01 }).on("change", () => this.updateDirectionalLight())
    }

    public updateDirectionalLight() {
        this.directionalDirection.setFromSpherical(this.spherical);
        this.directional.position.copy(this.directionalDirection);
        this.uLightDir.value = this.directionalDirection.clone().normalize();
    }
}