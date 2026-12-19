import {
	IconCheck,
	IconCopy,
	IconFilePlus,
	IconFolder,
	IconTrash,
	IconUpload
} from '@tabler/icons';
import classNames from 'classnames';
import * as React from 'react';
import {useTranslation} from 'react-i18next';
import {DialogCard} from '../../components/container/dialog-card';
import {CardContent} from '../../components/container/card';
import {ButtonBar} from '../../components/container/button-bar';
import {ConfirmButton} from '../../components/control/confirm-button';
import {IconButton} from '../../components/control/icon-button';
import {
	addPassageEditors,
	DialogComponentProps,
	useDialogsContext
} from '../../dialogs';
import {
	Passage,
	selectPassage,
	storyWithId,
	updatePassage,
	useStoriesContext
} from '../../store/stories';
import {useUndoableStoriesContext} from '../../store/undoable-stories';
import {StoryAsset} from '../../electron/main-process/story-assets.types';
import {isElectronRenderer} from '../../util/is-electron';
import {isChapbookFormat} from '../format';
import {
	useActivePassageEditor,
	usePassageFocusActions
} from '../passage-focus';
import {ImagePreview, SoundPreview} from './asset-preview';
import {AssetUsageList} from './asset-usage';
import {assetSnippet} from './snippets';
import {AssetUsage, findAssetUsage} from './usage';
import {useStoryAssets} from './use-story-assets';
import {checkAssetReferences} from './validate';
import './story-assets-dialog.css';

export interface StoryAssetsDialogProps extends DialogComponentProps {
	storyId: string;
}

export const StoryAssetsDialog: React.FC<StoryAssetsDialogProps> = props => {
	const {storyId, ...other} = props;
	const {stories} = useStoriesContext();
	const story = storyWithId(stories, storyId);
	const {assets, deleteAsset, error, importAsset, loading, revealAsset} =
		useStoryAssets(story);
	const {dispatch: storiesDispatch} = useUndoableStoriesContext();
	const {dispatch: dialogsDispatch} = useDialogsContext();
	const {centerPassage} = usePassageFocusActions();
	const activeEditor = useActivePassageEditor();
	const targetPassage = story.passages.find(
		({id}) => id === activeEditor?.passageId
	);
	const [feedbackPath, setFeedbackPath] = React.useState<string>();
	const feedbackTimeout = React.useRef<number>();
	const [enlargedName, setEnlargedName] = React.useState<string>();
	const [version, setVersion] = React.useState(() => Date.now());
	const {t} = useTranslation();
	const chapbook = isChapbookFormat(story.storyFormat);
	const issues = React.useMemo(
		() => checkAssetReferences(story, assets),
		[story, assets]
	);
	const usage = React.useMemo(() => {
		const result: Record<string, AssetUsage> = {};

		for (const asset of assets) {
			result[asset.relativePath] = findAssetUsage(story, asset);
		}

		return result;
	}, [story, assets]);

	React.useEffect(() => () => window.clearTimeout(feedbackTimeout.current), []);

	function showFeedback(asset: StoryAsset) {
		window.clearTimeout(feedbackTimeout.current);
		setFeedbackPath(asset.relativePath);
		feedbackTimeout.current = window.setTimeout(
			() => setFeedbackPath(undefined),
			1500
		);
	}

	async function handleAdd(asset: StoryAsset) {
		const snippet = assetSnippet(asset, chapbook);

		if (!targetPassage) {
			await navigator.clipboard.writeText(snippet);
		} else if (activeEditor?.editor) {
			// The editor saves this change, the same as if the user had typed it.

			activeEditor.editor.replaceSelection(`${snippet}\n`);
		} else {
			storiesDispatch(
				updatePassage(story, targetPassage, {
					text: targetPassage.text
						? `${targetPassage.text}\n${snippet}`
						: snippet
				}),
				t('undoChange.addToPassage')
			);
		}

		showFeedback(asset);
	}

	function handleShowPassage(passage: Passage) {
		storiesDispatch(selectPassage(story, passage, true));
		dialogsDispatch(addPassageEditors(story.id, [passage.id]));

		// Wait for the editor to open, since it changes how much of the map is
		// visible.

		window.setTimeout(() => centerPassage(passage));
	}

	function deletePrompt({name}: StoryAsset, {passages, places}: AssetUsage) {
		const names = [
			...passages.map(passage => passage.name),
			...places.map(place => t(`dialogs.storyAssets.places.${place}`))
		];

		if (names.length === 0) {
			return t('dialogs.storyAssets.deletePrompt', {name});
		}

		const shown = names.slice(0, 3);

		if (names.length > shown.length) {
			shown.push(
				t('dialogs.storyAssets.usedInMore', {
					count: names.length - shown.length
				})
			);
		}

		return t('dialogs.storyAssets.deleteUsedPrompt', {
			name,
			places: shown.join(', ')
		});
	}

	async function handleImport(kind: 'images' | 'sounds') {
		await importAsset(kind);

		// An import can replace a file that's already being previewed.

		setVersion(Date.now());
	}

	function renderAssetGroup(kind: 'images' | 'sounds') {
		const groupAssets = assets.filter(asset => asset.kind === kind);

		return (
			<div className="story-assets-group">
				<div className="story-assets-group-header">
					<h3>{t(`dialogs.storyAssets.${kind}`)}</h3>
					<IconButton
						icon={<IconUpload />}
						label={t(
							kind === 'images'
								? 'dialogs.storyAssets.importImage'
								: 'dialogs.storyAssets.importSound'
						)}
						onClick={() => handleImport(kind)}
					/>
				</div>
				{groupAssets.length === 0 ? (
					<p className="story-assets-empty">
						{t(
							kind === 'images'
								? 'dialogs.storyAssets.noImages'
								: 'dialogs.storyAssets.noSounds'
						)}
					</p>
				) : (
					<ul className={`story-assets-list ${kind}`}>
						{groupAssets.map(asset => (
							<li
								className={classNames('story-assets-row', {
									enlarged: kind === 'images' && enlargedName === asset.name
								})}
								key={asset.name}
							>
								{kind === 'images' && (
									<ImagePreview
										asset={asset}
										enlarged={enlargedName === asset.name}
										onChangeEnlarged={value =>
											setEnlargedName(value ? asset.name : undefined)
										}
										version={version}
									/>
								)}
								<span className="story-assets-name" title={asset.name}>
									{asset.name}
								</span>
								{kind === 'sounds' && (
									<SoundPreview asset={asset} version={version} />
								)}
								<AssetUsageList
									onShowPassage={handleShowPassage}
									usage={usage[asset.relativePath]}
								/>
								<ButtonBar>
									<IconButton
										icon={
											feedbackPath === asset.relativePath ? (
												<IconCheck />
											) : targetPassage ? (
												<IconFilePlus />
											) : (
												<IconCopy />
											)
										}
										label={t(
											`dialogs.storyAssets.${
												targetPassage
													? feedbackPath === asset.relativePath
														? 'added'
														: 'addToPassage'
													: feedbackPath === asset.relativePath
													? 'copied'
													: 'copyCode'
											}`
										)}
										onClick={() => handleAdd(asset)}
									/>
									{isElectronRenderer() && (
										<IconButton
											icon={<IconFolder />}
											iconOnly
											label={t('dialogs.storyAssets.reveal')}
											onClick={() => revealAsset(asset)}
										/>
									)}
									<ConfirmButton
										confirmIcon={<IconTrash />}
										confirmLabel={t('dialogs.storyAssets.delete')}
										confirmVariant="danger"
										icon={<IconTrash />}
										iconOnly
										label={t('dialogs.storyAssets.delete')}
										onConfirm={() => deleteAsset(asset)}
										prompt={deletePrompt(asset, usage[asset.relativePath])}
									/>
								</ButtonBar>
							</li>
						))}
					</ul>
				)}
			</div>
		);
	}

	return (
		<DialogCard
			{...other}
			className="story-assets-dialog"
			fixedSize
			headerLabel={t('dialogs.storyAssets.title')}
		>
			<CardContent>
				{assets.length > 0 && (
					<p className="story-assets-target">
						{targetPassage
							? t('dialogs.storyAssets.addingTo', {name: targetPassage.name})
							: t('dialogs.storyAssets.noOpenPassage')}
					</p>
				)}
				{error && (
					<p className="story-assets-error">
						{t('dialogs.storyAssets.loadError', {message: error})}
					</p>
				)}
				{!loading && issues.length > 0 && (
					<div className="story-assets-issues">
						<h3>{t('dialogs.storyAssets.issuesTitle')}</h3>
						<ul>
							{issues.map((issue, index) => (
								<li key={index}>
									{t(
										issue.type === 'missing'
											? 'dialogs.storyAssets.issueMissing'
											: 'dialogs.storyAssets.issueOutsideAssetsFolder',
										{
											path: issue.path,
											location:
												issue.passageName ??
												t('dialogs.storyAssets.issueLocationStylesheet')
										}
									)}
								</li>
							))}
						</ul>
					</div>
				)}
				{/* Assets reload whenever the story is edited, which shouldn't interrupt
				a sound that's playing. */}
				{(!loading || assets.length > 0) && (
					<>
						{renderAssetGroup('images')}
						{renderAssetGroup('sounds')}
					</>
				)}
			</CardContent>
		</DialogCard>
	);
};

// Identifies this dialog in the dialogLayouts preference.
StoryAssetsDialog.displayName = 'StoryAssetsDialog';
